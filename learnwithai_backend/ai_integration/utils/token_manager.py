"""
Token management utilities for AI integration.

This module provides utilities to count tokens and manage context window limits
to prevent exceeding model capacity.
"""

import tiktoken
from django.conf import settings
from typing import Dict, List, Optional


class TokenManager:
    """Manages token counting and context window validation."""
    
    def __init__(self):
        """Initialize the token manager with model configuration."""
        self.config = settings.AI_CONFIG
        self.encoding = tiktoken.get_encoding("cl100k_base")  # GPT-4/GPT-3.5 encoding
        
    def count_tokens(self, text: str) -> int:
        """
        Count the number of tokens in a text string.
        
        Args:
            text: The text to count tokens for
            
        Returns:
            Number of tokens in the text
        """
        if not text:
            return 0
        return len(self.encoding.encode(text))
    
    def count_messages_tokens(self, messages: List[Dict[str, str]]) -> int:
        """
        Count tokens in a list of messages (chat format).
        
        Args:
            messages: List of message dictionaries with 'role' and 'content'
            
        Returns:
            Total number of tokens including message formatting overhead
        """
        total_tokens = 0
        for message in messages:
            # Add 4 tokens per message for formatting (<|start|>role/name\n{content}<|end|>\n)
            total_tokens += 4
            total_tokens += self.count_tokens(message.get('content', ''))
            total_tokens += self.count_tokens(message.get('role', ''))
        
        # Add 2 tokens for assistant reply priming
        total_tokens += 2
        return total_tokens
    
    def validate_and_truncate(
        self,
        system_prompt: str,
        user_prompt: str,
        context_data: Optional[List[Dict[str, any]]] = None,
        history: Optional[List[Dict[str, str]]] = None
    ) -> Dict[str, any]:
        """
        Validate total tokens and apply smart truncation if needed.
        
        This function implements the "Token Gatekeeper" pattern:
        1. Preserves system_prompt (always needed)
        2. Preserves user_prompt (the actual question)
        3. Truncates context_data (asset chunks) if needed
        4. Truncates history (conversation history) from oldest to newest if needed
        
        Args:
            system_prompt: The system instructions (preserved)
            user_prompt: The user's question (preserved)
            context_data: List of context chunks with 'text' and 'tokens' keys
            history: List of conversation history messages
            
        Returns:
            Dictionary with:
                - 'messages': Final list of messages ready for API
                - 'total_tokens': Total token count
                - 'truncated': Boolean indicating if truncation occurred
                - 'truncation_info': Details about what was truncated
        """
        max_tokens = self.config['MAX_USABLE_TOKENS']
        
        # Initialize components
        context_data = context_data or []
        history = history or []
        
        # Count base tokens (system + user prompt)
        system_tokens = self.count_tokens(system_prompt)
        user_tokens = self.count_tokens(user_prompt)
        base_tokens = system_tokens + user_tokens + 10  # +10 for message formatting
        
        # Calculate available tokens for context and history
        available_tokens = max_tokens - base_tokens
        
        truncated = False
        truncation_info = {
            'context_chunks_removed': 0,
            'history_messages_removed': 0,
            'original_context_chunks': len(context_data),
            'original_history_messages': len(history)
        }
        
        # Smart truncation algorithm
        context_tokens = sum(chunk.get('tokens', self.count_tokens(chunk.get('text', ''))) 
                           for chunk in context_data)
        history_tokens = self.count_messages_tokens(history)
        
        # If we exceed available tokens, start truncating
        if context_tokens + history_tokens > available_tokens:
            truncated = True
            
            # Strategy 1: Truncate context data first (keep most recent chunks)
            if context_tokens > available_tokens * 0.6:  # Context should use max 60% of available
                target_context_tokens = int(available_tokens * 0.6)
                truncated_context = []
                current_tokens = 0
                
                # Keep chunks from the end (most recent/relevant)
                for chunk in reversed(context_data):
                    chunk_tokens = chunk.get('tokens', self.count_tokens(chunk.get('text', '')))
                    if current_tokens + chunk_tokens <= target_context_tokens:
                        truncated_context.insert(0, chunk)
                        current_tokens += chunk_tokens
                    else:
                        truncation_info['context_chunks_removed'] += 1
                
                context_data = truncated_context
                context_tokens = current_tokens
            
            # Strategy 2: Truncate history (keep most recent messages)
            remaining_tokens = available_tokens - context_tokens
            if history_tokens > remaining_tokens:
                truncated_history = []
                current_tokens = 0
                
                # Keep messages from the end (most recent)
                for message in reversed(history):
                    message_tokens = self.count_tokens(message.get('content', ''))
                    if current_tokens + message_tokens <= remaining_tokens:
                        truncated_history.insert(0, message)
                        current_tokens += message_tokens
                    else:
                        truncation_info['history_messages_removed'] += 1
                
                history = truncated_history
                history_tokens = current_tokens
        
        # Build final messages list
        messages = [
            {"role": "system", "content": system_prompt}
        ]
        
        # Add history
        messages.extend(history)
        
        # Add context data to user prompt if available
        if context_data:
            context_text = "\n\n".join([
                f"--- Context Chunk {i+1} ---\n{chunk.get('text', '')}"
                for i, chunk in enumerate(context_data)
            ])
            final_user_content = f"{context_text}\n\n{user_prompt}"
        else:
            final_user_content = user_prompt
        
        messages.append({"role": "user", "content": final_user_content})
        
        # Calculate final token count
        total_tokens = self.count_messages_tokens(messages)
        
        return {
            'messages': messages,
            'total_tokens': total_tokens,
            'truncated': truncated,
            'truncation_info': truncation_info,
            'within_limit': total_tokens <= max_tokens
        }


# Singleton instance
_token_manager = None

def get_token_manager() -> TokenManager:
    """Get or create the global TokenManager instance."""
    global _token_manager
    if _token_manager is None:
        _token_manager = TokenManager()
    return _token_manager


# Convenience functions
def count_tokens(text: str) -> int:
    """Count tokens in a text string."""
    return get_token_manager().count_tokens(text)


def validate_and_truncate(
    system_prompt: str,
    user_prompt: str,
    context_data: Optional[List[Dict[str, any]]] = None,
    history: Optional[List[Dict[str, str]]] = None
) -> Dict[str, any]:
    """Validate and truncate prompts to fit within token limits."""
    return get_token_manager().validate_and_truncate(
        system_prompt, user_prompt, context_data, history
    )
