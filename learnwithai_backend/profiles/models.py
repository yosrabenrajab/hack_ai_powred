import uuid
from django.db import models
from django.conf import settings

def profile_image_path(instance, filename):
    # Generates a unique path for avatar/cover images
    ext = filename.split('.')[-1]
    filename = f'{uuid.uuid4()}.{ext}'
    return f'profiles/user_{instance.user.id}/{filename}'

class Profile(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='profile')
    bio = models.TextField(blank=True, default='')
    avatar = models.ImageField(upload_to=profile_image_path, null=True, blank=True)
    cover_image = models.ImageField(upload_to=profile_image_path, null=True, blank=True)
    
    # Stores data like: [{"domain": "Python", "level": "Intermediate"}]
    experience_levels = models.JSONField(default=list, blank=True)
    
    # Stores data like: ["Project-Based", "Friendly", "Web Development"]
    learning_preferences = models.JSONField(default=list, blank=True)
    
    # AI-extracted stylistic rules from user feedback
    # Stores data like: ["Avoid metaphors", "Use Python 3.10+ syntax", "Keep answers under 200 words"]
    ai_style_rules = models.JSONField(
        default=list,
        blank=True,
        help_text="AI-extracted stylistic preferences from user reviews"
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.username}'s Profile"