from django.db import models
from django.conf import settings
from django.core.validators import MinValueValidator, MaxValueValidator


class Review(models.Model):
    """
    Model for storing user reviews and feedback on lessons.
    
    Reviews are analyzed by AI to extract stylistic preferences and improve
    future content generation.
    """
    
    # Relationships
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='reviews',
        help_text="User who submitted the review"
    )
    lesson = models.ForeignKey(
        'courses.Lesson',
        on_delete=models.CASCADE,
        related_name='reviews',
        help_text="Lesson being reviewed"
    )
    
    # Review content
    rating = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)],
        help_text="Rating from 1 (poor) to 5 (excellent)"
    )
    comment = models.TextField(
        blank=True,
        help_text="User's detailed feedback and comments"
    )
    
    # AI Analysis tracking
    is_analyzed = models.BooleanField(
        default=False,
        help_text="Whether AI has extracted stylistic rules from this review"
    )
    analysis_data = models.JSONField(
        default=dict,
        blank=True,
        help_text="Extracted insights and patterns from AI analysis"
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    analyzed_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text="When the AI analysis was performed"
    )
    
    class Meta:
        ordering = ['-created_at']
        unique_together = ['user', 'lesson']  # One review per user per lesson
        indexes = [
            models.Index(fields=['lesson', '-created_at']),
            models.Index(fields=['user', '-created_at']),
            models.Index(fields=['is_analyzed']),
        ]
    
    def __str__(self):
        return f"Review by {self.user.username} for {self.lesson.title} ({self.rating}/5)"
