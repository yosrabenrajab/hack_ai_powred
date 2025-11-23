"""
Signal handlers for automatic review analysis.

Automatically triggers AI analysis when reviews are created.
"""

import logging
from django.db.models.signals import post_save
from django.dispatch import receiver
from reviews.models import Review
from reviews.tasks import queue_feedback_analysis

logger = logging.getLogger(__name__)


@receiver(post_save, sender=Review)
def auto_analyze_review(sender, instance, created, **kwargs):
    """
    Automatically queue review for AI analysis when created.
    
    Args:
        sender: The model class (Review)
        instance: The actual Review instance
        created: Boolean indicating if this is a new instance
        **kwargs: Additional keyword arguments
    """
    if created and instance.comment.strip():
        logger.info(
            f"New review created: {instance.id} by {instance.user.username} "
            f"for lesson {instance.lesson.title}"
        )
        
        queue_feedback_analysis(instance.id)
        logger.info(f"Queued review {instance.id} for analysis")
    elif created:
        logger.info(
            f"Review {instance.id} created without comment, skipping analysis"
        )
