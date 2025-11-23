"""
Background tasks for review analysis.

These tasks analyze user feedback to extract stylistic preferences
and improve future AI-generated content.
"""

import logging
from django.utils import timezone
from django_q.tasks import async_task
from reviews.models import Review
from ai_integration.services import get_ai_provider

logger = logging.getLogger(__name__)


def analyze_feedback_task(review_id: int) -> dict:
    """
    Analyze a user review to extract stylistic rules.
    
    Uses AI to analyze the review comment and extract actionable
    stylistic preferences that should be applied to future content.
    
    Args:
        review_id: ID of the Review to analyze
        
    Returns:
        Dictionary with analysis results
    """
    try:
        # Get the review
        review = Review.objects.select_related('user', 'lesson').get(id=review_id)
        
        # Skip if already analyzed or no comment
        if review.is_analyzed or not review.comment.strip():
            logger.info(f"Skipping review {review_id}: already analyzed or no comment")
            return {
                'success': True,
                'review_id': review_id,
                'skipped': True
            }
        
        logger.info(f"Analyzing review {review_id} from user {review.user.username}")
        
        # Build analysis prompt
        system_prompt = """You are an expert at analyzing user feedback to extract actionable stylistic preferences.

Your task is to analyze a user's review of a lesson and extract ONE specific, actionable stylistic rule that should be followed in future content generation.

Rules for extraction:
1. Focus on HOW the content should be presented, not WHAT topics to cover
2. Be specific and actionable (e.g., "Use code examples in Python 3.10+ syntax" not "make it better")
3. Extract preferences about: tone, length, complexity, examples, metaphors, formatting, etc.
4. If the review is positive, extract what they liked; if negative, extract what to avoid
5. Return ONLY the rule as a single sentence, or "NO_RULE" if no clear preference can be extracted

Examples:
- Review: "Too many metaphors, just give me the facts" → Rule: "Avoid metaphors and focus on direct explanations"
- Review: "Love the short examples!" → Rule: "Keep code examples concise and focused"
- Review: "This was great!" → "NO_RULE" (no specific preference)"""

        user_prompt = f"""Lesson Title: {review.lesson.title}
Rating: {review.rating}/5
User Comment: {review.comment}

Extract ONE actionable stylistic rule:"""

        # Call AI provider
        ai_provider = get_ai_provider()
        response = ai_provider.generate_content(
            system_prompt=system_prompt,
            user_prompt=user_prompt,
            temperature=0.3  # Lower temperature for more consistent extraction
        )
        
        extracted_rule = response.get('content', '').strip()
        
        # Check if a valid rule was extracted
        if extracted_rule and extracted_rule != "NO_RULE" and len(extracted_rule) > 10:
            # Get user's profile
            profile = review.user.profile
            
            # Add rule to profile if not already present
            current_rules = profile.ai_style_rules or []
            if extracted_rule not in current_rules:
                current_rules.append(extracted_rule)
                profile.ai_style_rules = current_rules
                profile.save(update_fields=['ai_style_rules'])
                
                logger.info(f"Added new style rule for user {review.user.username}: {extracted_rule}")
                rule_added = True
            else:
                logger.info(f"Rule already exists for user {review.user.username}")
                rule_added = False
        else:
            logger.info(f"No actionable rule extracted from review {review_id}")
            extracted_rule = None
            rule_added = False
        
        # Update review
        review.is_analyzed = True
        review.analyzed_at = timezone.now()
        review.analysis_data = {
            'extracted_rule': extracted_rule,
            'rule_added': rule_added,
            'analyzed_at': review.analyzed_at.isoformat()
        }
        review.save(update_fields=['is_analyzed', 'analyzed_at', 'analysis_data'])
        
        return {
            'success': True,
            'review_id': review_id,
            'rule_extracted': extracted_rule,
            'rule_added': rule_added
        }
        
    except Review.DoesNotExist:
        logger.error(f"Review {review_id} not found")
        return {
            'success': False,
            'error': 'Review not found'
        }
        
    except Exception as e:
        logger.error(f"Failed to analyze review {review_id}: {str(e)}", exc_info=True)
        return {
            'success': False,
            'review_id': review_id,
            'error': str(e)
        }


def queue_feedback_analysis(review_id: int) -> str:
    """
    Queue a review for background analysis.
    
    Args:
        review_id: ID of the Review to analyze
        
    Returns:
        Task ID from Django-Q
    """
    task_id = async_task(
        'reviews.tasks.analyze_feedback_task',
        review_id,
        task_name=f'analyze_review_{review_id}',
        timeout=300,  # 5 minutes timeout
        hook='reviews.tasks.analyze_feedback_hook'
    )
    
    logger.info(f"Queued review {review_id} for analysis with task ID: {task_id}")
    return task_id


def analyze_feedback_hook(task):
    """
    Hook called after feedback analysis completes.
    
    Args:
        task: Django-Q Task object
    """
    if task.success:
        logger.info(f"Feedback analysis task {task.id} completed successfully")
    else:
        logger.error(f"Feedback analysis task {task.id} failed: {task.result}")
