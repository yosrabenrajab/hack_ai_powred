import os
from django.db import models
from django.conf import settings
import uuid

def user_asset_path(instance, filename):
    # Get the file extension
    ext = filename.split('.')[-1]
    # Generate a unique filename with uuid
    filename = f'{uuid.uuid4()}.{ext}'
    # Return the new path
    return f'user_{instance.owner.id}/{filename}'

class Asset(models.Model):
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='assets')
    file = models.FileField(upload_to=user_asset_path)
    name = models.CharField(max_length=255)
    file_type = models.CharField(max_length=50, blank=True)
    file_size = models.PositiveIntegerField(null=True, blank=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        # Automatically set the name from the file name if not provided
        if not self.name:
            self.name = os.path.basename(self.file.name)
        
        # Optionally, set the file type based on extension
        if not self.file_type:
            self.file_type = self.file.name.split('.')[-1].lower() if '.' in self.file.name else 'unknown'

        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.name} ({self.owner.username})'