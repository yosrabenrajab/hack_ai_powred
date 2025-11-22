import uuid
from django.db import models
from django.conf import settings

# Re-using the Asset model from the assets app
from assets.models import Asset


class Course(models.Model):
    class DifficultyLevel(models.TextChoices):
        BEGINNER = 'beginner', 'Beginner'
        INTERMEDIATE = 'intermediate', 'Intermediate'
        ADVANCED = 'advanced', 'Advanced'
        EXPERT = 'expert', 'Expert'

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    
    class GenerationStatus(models.TextChoices):
        PENDING = 'pending', 'Pending'
        GENERATING_UNITS = 'generating_units', 'Generating Units'
        GENERATING_LESSONS = 'generating_lessons', 'Generating Lessons'
        COMPLETED = 'completed', 'Completed'
        FAILED = 'failed', 'Failed'

    # --- NEW FIELDS START HERE ---
    status = models.CharField(
        max_length=20,
        choices=GenerationStatus.choices,
        default=GenerationStatus.PENDING
    )
    target_audience = models.CharField(max_length=255, blank=True)
    learner_context = models.JSONField(
        default=dict, 
        blank=True,
        help_text='{"current_state": "...", "desired_state": "..."}'
    )
    restrictions = models.JSONField(
        default=dict, 
        blank=True,
        help_text='{"banned_tech": [], "excluded_topics": [], "banned_styles": []}'
    )
    difficulty = models.CharField(
        max_length=20,
        choices=DifficultyLevel.choices,
        blank=True
    )
    user_notes = models.TextField(blank=True, help_text="Free-form notes from the user for the AI.")
    language = models.CharField(
        max_length=10,
        default='en',
        help_text='Language code (e.g., "en", "ar") for content direction'
    )
    # --- NEW FIELDS END HERE ---

    objectives = models.JSONField(default=list)
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='courses')
    assets = models.ManyToManyField(Asset, related_name='courses', blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title

class Unit(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    order = models.PositiveIntegerField()
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name="units")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order"]

    def __str__(self):
        return f"{self.course.title} - Unit {self.order}: {self.title}"


class Lesson(models.Model):
    class LessonType(models.TextChoices):
        LESSON = "lesson", "Lesson"
        QUIZ = "quiz", "Quiz"
        
    class ContentStatus(models.TextChoices):
        EMPTY = 'empty', 'Empty'
        GENERATING = 'generating', 'Generating'
        COMPLETED = 'completed', 'Completed'
        FAILED = 'failed', 'Failed'

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    lesson_type = models.CharField(
        max_length=10, choices=LessonType.choices, default=LessonType.LESSON
    )
    order = models.PositiveIntegerField()
    content = models.JSONField(default=dict, blank=True)  # Flexible content field
    content_status = models.CharField(
        max_length=20,
        choices=ContentStatus.choices,
        default=ContentStatus.EMPTY
    )
    unit = models.ForeignKey(Unit, on_delete=models.CASCADE, related_name="lessons")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order"]

    def __str__(self):
        return f"{self.unit.title} - Lesson {self.order}: {self.title}"
