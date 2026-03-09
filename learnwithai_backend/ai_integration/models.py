from django.db import models


class TaskStatus(models.Model):
    """Store async task status in database for reliable cross-process tracking."""
    task_id = models.CharField(max_length=100, primary_key=True)
    status = models.CharField(max_length=20, default='queued')
    progress = models.IntegerField(default=0)
    result = models.JSONField(null=True, blank=True)
    error = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'ai_task_status'
    
    def __str__(self):
        return f"{self.task_id} - {self.status}"


class Conversation(models.Model):
    """
    Store the single active conversation for a user.
    Previous conversations are deleted when a new one is updated.
    """
    user = models.OneToOneField('users.User', on_delete=models.CASCADE, related_name='active_conversation')
    messages = models.JSONField(default=list)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Conversation for {self.user.email}"
