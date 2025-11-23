"""
Background tasks for asset processing.

These tasks run asynchronously via Django-Q to process uploaded files
without blocking the request-response cycle.
"""

import logging
from datetime import datetime
from django.utils import timezone
from django_q.tasks import async_task
from assets.models import Asset
from assets.utils import process_file_to_chunks, generate_quick_summary

logger = logging.getLogger(__name__)


def process_asset_task(asset_id: int) -> dict:
    """
    Process an uploaded asset: extract text, chunk it, and generate summary.
    
    This task is designed to run asynchronously via Django-Q.
    
    Args:
        asset_id: ID of the Asset to process
        
    Returns:
        Dictionary with processing results and statistics
    """
    try:
        # Get the asset
        asset = Asset.objects.get(id=asset_id)
        
        # Update status to PROCESSING
        asset.processing_status = Asset.ProcessingStatus.PROCESSING
        asset.save(update_fields=['processing_status'])
        
        logger.info(f"Starting processing for asset {asset_id}: {asset.name}")
        
        # Get file path
        file_path = asset.file.path
        file_type = asset.file_type
        
        # Extract and chunk text
        full_text, chunks = process_file_to_chunks(
            file_path=file_path,
            file_type=file_type,
            chunk_size=700,  # ~700 words per chunk
            overlap_size=50   # 50 words overlap
        )
        
        # Generate quick summary (first 2000 chars)
        summary = generate_quick_summary(full_text, max_chars=2000)
        
        # Update asset with processed data
        asset.content_chunks = chunks
        asset.summary = summary
        asset.processing_status = Asset.ProcessingStatus.COMPLETED
        asset.processed_at = timezone.now()
        asset.save(update_fields=[
            'content_chunks',
            'summary',
            'processing_status',
            'processed_at'
        ])
        
        logger.info(
            f"Successfully processed asset {asset_id}: "
            f"{len(chunks)} chunks created, "
            f"{len(full_text)} chars total"
        )
        
        return {
            'success': True,
            'asset_id': asset_id,
            'chunks_count': len(chunks),
            'total_chars': len(full_text),
            'summary_chars': len(summary)
        }
        
    except Asset.DoesNotExist:
        logger.error(f"Asset {asset_id} not found")
        return {
            'success': False,
            'error': 'Asset not found'
        }
        
    except Exception as e:
        logger.error(f"Failed to process asset {asset_id}: {str(e)}", exc_info=True)
        
        # Update status to FAILED
        try:
            asset = Asset.objects.get(id=asset_id)
            asset.processing_status = Asset.ProcessingStatus.FAILED
            asset.save(update_fields=['processing_status'])
        except:
            pass
        
        return {
            'success': False,
            'asset_id': asset_id,
            'error': str(e)
        }


def queue_asset_processing(asset_id: int) -> str:
    """
    Queue an asset for background processing.
    
    Args:
        asset_id: ID of the Asset to process
        
    Returns:
        Task ID from Django-Q
    """
    task_id = async_task(
        'assets.tasks.process_asset_task',
        asset_id,
        task_name=f'process_asset_{asset_id}',
        timeout=600,  # 10 minutes timeout
        hook='assets.tasks.process_asset_hook'
    )
    
    logger.info(f"Queued asset {asset_id} for processing with task ID: {task_id}")
    return task_id


def process_asset_hook(task):
    """
    Hook called after asset processing completes.
    
    Args:
        task: Django-Q Task object
    """
    if task.success:
        logger.info(f"Asset processing task {task.id} completed successfully")
    else:
        logger.error(f"Asset processing task {task.id} failed: {task.result}")
