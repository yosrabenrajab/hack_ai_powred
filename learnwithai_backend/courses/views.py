from rest_framework import viewsets, permissions
from .models import Course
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
        return Course.objects.filter(owner=user).prefetch_related('units__lessons', 'assets')

    def perform_create(self, serializer):
        """
        Assign the current user as the owner and trigger the
        AI generation task in the background.
        """
        course = serializer.save(owner=self.request.user)
        
        # Launch the background task
        async_task('courses.tasks.generate_course_units_task', course.id)