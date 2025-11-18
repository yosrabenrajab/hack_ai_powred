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
