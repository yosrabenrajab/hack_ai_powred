"""
Signal handlers for automatic asset processing.

Automatically triggers background processing when assets are created.
"""

import logging
from django.db.models.signals import post_save
from django.dispatch import receiver
from assets.models import Asset
from assets.tasks import queue_asset_processing

logger = logging.getLogger(__name__)


@receiver(post_save, sender=Asset)
def auto_process_asset(sender, instance, created, **kwargs):
    """
    Automatically queue asset for processing when created.
    
    Args:
        sender: The model class (Asset)
        instance: The actual Asset instance
        created: Boolean indicating if this is a new instance
        **kwargs: Additional keyword arguments
    """
    if created:
        logger.info(f"New asset created: {instance.id} - {instance.name}")
        
        # Only process supported file types
        supported_types = ['pdf', 'docx', 'doc']
        if instance.file_type in supported_types:
            queue_asset_processing(instance.id)
            logger.info(f"Queued asset {instance.id} for processing")
        else:
            logger.warning(
                f"Asset {instance.id} has unsupported type '{instance.file_type}', "
                f"skipping processing"
            )
