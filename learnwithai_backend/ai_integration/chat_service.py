"""
Contextual chat service with 4-layer context building.

Provides intelligent chat responses with awareness of:
1. Explicit context (user-selected text)
2. Implicit context (current lesson + assets)
3. Conversation history
4. User style preferences
"""

from typing import List, Dict, Optional
from courses.models import Lesson
from ai_integration.services import get_ai_provider
from ai_integration.prompt_construction import construct_safe_prompt
from ai_integration.utils.retrieval import retrieve_lesson_context
import logging

logger = logging.getLogger(__name__)


class ChatService:
    """
    Service for handling contextual chat interactions.
    
    Implements 4-layer context building for intelligent responses.
    """
    
    def __init__(self):
        self.ai_provider = get_ai_provider()
    
    def build_chat_prompt(
        self,
        user_message: str,
        user_profile,
        explicit_context: List[str] = None,
        lesson: Optional[Lesson] = None,
        course_assets: Optional[List] = None,
        history: List[Dict[str, str]] = None
    ) -> Dict:
        """
        Build a context-aware chat prompt with 4 layers of information.
        
        Layers (in order of priority):
        1. System instructions
        2. Explicit context (user-selected text) - HIGHEST PRIORITY
        3. Implicit context (lesson + relevant asset chunks)
        4. Conversation history
        
        Args:
            user_message: User's question
            user_profile: User's profile for style preferences
            explicit_context: List of user-selected text snippets
            lesson: Current lesson (for implicit context)
            course_assets: Course assets for retrieval
            history: Conversation history
            
        Returns:
            Prompt construction result
        """
        # Layer 1: System instructions
        base_system_prompt = (
            "You are a friendly, helpful AI tutor. Your role is to answer questions, "
            "explain concepts, and guide learning. "
            "Use the provided context to give accurate, relevant answers. "
            "If you don't know something based on the context, say so honestly. "
            "Be conversational but educational."
        )
        
        # Layer 2 & 3: Build user prompt with context layers
        user_prompt_parts = []
        
        # Layer 2: Explicit context (HIGHEST PRIORITY)
        if explicit_context and any(explicit_context):
            user_prompt_parts.append("--- USER-SELECTED CONTEXT (PRIORITY) ---")
            user_prompt_parts.append(
                "The user has specifically selected the following text for this conversation. "
                "This is the MOST IMPORTANT context for answering their question:"
            )
            for i, text in enumerate(explicit_context, 1):
                if text and text.strip():
                    user_prompt_parts.append(f"\n[Selected Text {i}]")
                    user_prompt_parts.append(text.strip())
            user_prompt_parts.append("--- END USER-SELECTED CONTEXT ---\n")
        
        # Layer 3: Implicit context (lesson + assets)
        lesson_context = None
        if lesson:
            lesson_context = {
                'title': lesson.title,
                'description': lesson.description
            }
            
            # Add lesson info
            user_prompt_parts.append("--- CURRENT LESSON CONTEXT ---")
            user_prompt_parts.append(f"Lesson: {lesson.title}")
            if lesson.description:
                user_prompt_parts.append(f"Description: {lesson.description}")
            user_prompt_parts.append("--- END LESSON CONTEXT ---\n")
        
        # Add user's question
        user_prompt_parts.append("--- USER QUESTION ---")
        user_prompt_parts.append(user_message)
        user_prompt_parts.append("--- END QUESTION ---")
        
        core_user_prompt = "\n".join(user_prompt_parts)
        
        # Use construct_safe_prompt for token management and asset retrieval
        return construct_safe_prompt(
            base_system_prompt=base_system_prompt,
            core_user_prompt=core_user_prompt,
            profile=user_profile,
            lesson_context=lesson_context,
            course_assets=course_assets,
            max_context_chunks=3,  # Fewer chunks for chat to leave room for history
            history=history or []
        )
    
    def send_message(
        self,
        user,
        message: str,
        lesson_id: Optional[str] = None,
        explicit_context: Optional[List[str]] = None,
        history: Optional[List[Dict[str, str]]] = None
    ) -> Dict:
        """
        Send a chat message and get AI response.
        
        Args:
            user: User instance
            message: User's message
            lesson_id: Optional lesson ID for context
            explicit_context: Optional user-selected text
            history: Optional conversation history
            
        Returns:
            Dictionary with response and metadata
        """
        try:
            # Get lesson if provided
            lesson = None
            course_assets = None
            if lesson_id:
                try:
                    lesson = Lesson.objects.select_related('unit__course').get(id=lesson_id)
                    course_assets = lesson.unit.course.assets.filter(
                        processing_status='COMPLETED'
                    )
                except Lesson.DoesNotExist:
                    logger.warning(f"Lesson {lesson_id} not found for chat context")
            
            # Build prompt
            prompt_result = self.build_chat_prompt(
                user_message=message,
                user_profile=user.profile,
                explicit_context=explicit_context,
                lesson=lesson,
                course_assets=course_assets,
                history=history
            )
            
            # Get AI response
            response = self.ai_provider.generate_content(
                messages=prompt_result['messages']
            )
            
            return {
                'response': response.get('content', ''),
                'tokens_used': prompt_result['total_tokens'],
                'context_chunks_used': prompt_result.get('context_chunks_used', 0),
                'success': True
            }
            
        except Exception as e:
            logger.error(f"Error in chat service: {str(e)}", exc_info=True)
            return {
                'response': 'I apologize, but I encountered an error processing your message. Please try again.',
                'success': False,
                'error': str(e)
            }
