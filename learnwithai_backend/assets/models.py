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
    """
    Model representing user-uploaded learning materials (PDFs, documents, etc.).
    
    Enhanced with AI processing capabilities to store content summaries and chunks
    for efficient context management.
    """
    
    class ProcessingStatus(models.TextChoices):
        """Status of AI content processing for this asset."""
        PENDING = 'PENDING', 'Pending Processing'
        PROCESSING = 'PROCESSING', 'Currently Processing'
        COMPLETED = 'COMPLETED', 'Processing Completed'
        FAILED = 'FAILED', 'Processing Failed'
    
    # Basic file information
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='assets')
    file = models.FileField(upload_to=user_asset_path)
    name = models.CharField(max_length=255)
    file_type = models.CharField(max_length=50, blank=True)
    file_size = models.PositiveIntegerField(null=True, blank=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)
    
    # AI Processing fields
    summary = models.TextField(
        blank=True,
        help_text="AI-generated summary of the asset content for course generation"
    )
    content_chunks = models.JSONField(
        default=list,
        blank=True,
        help_text="Content divided into chunks with token counts. Format: [{'index': 0, 'text': '...', 'tokens': 150}]"
    )
    processing_status = models.CharField(
        max_length=20,
        choices=ProcessingStatus.choices,
        default=ProcessingStatus.PENDING,
        help_text="Current status of AI content processing"
    )
    processed_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text="Timestamp when processing was completed"
    )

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