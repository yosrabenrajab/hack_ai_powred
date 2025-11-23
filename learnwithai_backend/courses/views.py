from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Course, Lesson
from .serializers import CourseSerializer
from django_q.tasks import async_task


class CourseViewSet(viewsets.ModelViewSet):
    """
    API endpoint that allows courses to be viewed or edited.
    """

    serializer_class = CourseSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        """
        This view should return a list of all the courses
        for the currently authenticated user.
        It uses prefetch_related to optimize database queries by fetching
        all related units and lessons in a minimal number of queries.
        """
        user = self.request.user
        return Course.objects.filter(owner=user).prefetch_related(
            "units__lessons", "assets"
        )

    def perform_create(self, serializer):
        """
        Assign the current user as the owner and trigger the
        AI generation task in the background.
        """
        course = serializer.save(owner=self.request.user)

        # Launch the background task
        async_task("courses.tasks.generate_course_units_task", course.id)


# Create a new ViewSet for Lesson actions
class LessonViewSet(viewsets.GenericViewSet):
    queryset = Lesson.objects.all()
    permission_classes = [permissions.IsAuthenticated]

    @action(detail=True, methods=["post"])
    def generate_content(self, request, pk=None):
        try:
            lesson = self.get_object()

            # Check if the user owns this lesson
            if lesson.unit.course.owner != request.user:
                return Response(
                    {"detail": "You do not have permission to perform this action."},
                    status=status.HTTP_403_FORBIDDEN,
                )

            # Check if content is already being generated
            if lesson.content_status == Lesson.ContentStatus.GENERATING:
                return Response(
                    {"status": "Content generation is already in progress."},
                    status=status.HTTP_409_CONFLICT,
                )

            # Check if content already exists
            if lesson.content_status == Lesson.ContentStatus.COMPLETED:
                return Response(
                    {"status": "Content already exists."},
                    status=status.HTTP_409_CONFLICT,
                )

            # If there was a previous failure, reset status to EMPTY to allow retry
            if lesson.content_status == Lesson.ContentStatus.FAILED:
                lesson.content_status = Lesson.ContentStatus.EMPTY
                lesson.save()

            # Trigger the task
            async_task("courses.tasks.generate_lesson_content_task", lesson.id)

            return Response(
                {"status": "Content generation started"},
                status=status.HTTP_202_ACCEPTED,
            )
        except Lesson.DoesNotExist:
            return Response({"detail": "Not found."}, status=status.HTTP_404_NOT_FOUND)
    
    @action(detail=True, methods=["patch"])
    def update_component(self, request, pk=None):
        """
        Update a specific component in a lesson's content.
        
        This implements the "human-in-the-loop" pattern where users can
        approve AI-generated modifications (👍) or reject them (👎).
        
        PATCH /api/v1/courses/lessons/{id}/update_component/
        
        Request body:
        {
            "component_index": 2,
            "new_content": {...}
        }
        """
        try:
            lesson = self.get_object()
            
            # Check ownership
            if lesson.unit.course.owner != request.user:
                return Response(
                    {"detail": "You do not have permission to perform this action."},
                    status=status.HTTP_403_FORBIDDEN,
                )
            
            # Get request data
            component_index = request.data.get('component_index')
            new_content = request.data.get('new_content')
            
            # Validate inputs
            if component_index is None:
                return Response(
                    {"detail": "component_index is required"},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            
            if new_content is None:
                return Response(
                    {"detail": "new_content is required"},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            
            # Get current content
            content = lesson.content or {}
            components = content.get('components', [])
            
            # Validate index
            if not isinstance(component_index, int) or component_index < 0 or component_index >= len(components):
                return Response(
                    {"detail": f"Invalid component_index. Must be between 0 and {len(components) - 1}"},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            
            
            # Update the component
            print(f"[DEBUG] Updating component at index {component_index}")
            print(f"[DEBUG] Original component: {components[component_index]}")
            print(f"[DEBUG] New content: {new_content}")
            
            components[component_index] = new_content
            content['components'] = components
            lesson.content = content
            lesson.save(update_fields=['content'])
            
            print(f"[DEBUG] Updated component: {components[component_index]}")
            print(f"[DEBUG] Total components after update: {len(components)}")
            
            return Response(
                {
                    "status": "Component updated successfully",
                    "component_index": component_index
                },
                status=status.HTTP_200_OK,
            )
            
        except Lesson.DoesNotExist:
            return Response({"detail": "Not found."}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response(
                {"detail": f"Error updating component: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
