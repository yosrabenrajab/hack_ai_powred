"""
Interactive tools for AI-powered content manipulation.

This module implements the Strategy Pattern for flexible tool architecture,
allowing easy addition of new tools without modifying core code.
"""

from abc import ABC, abstractmethod
from typing import Dict, Any, Optional
from ai_integration.services import get_ai_provider
from ai_integration.prompt_construction import construct_safe_prompt


class BaseTool(ABC):
    """
    Abstract base class for all AI-powered tools.
    
    Tools transform selected content based on specific strategies
    (summarize, simplify, generate quiz, etc.)
    """
    
    name: str = "base_tool"
    description: str = "Base tool"
    
    @abstractmethod
    def build_prompt(
        self,
        selected_text: str,
        context: Optional[Dict[str, Any]] = None,
        user_profile=None
    ) -> tuple[str, str]:
        """
        Build the system and user prompts for this tool.
        
        Args:
            selected_text: Text selected by the user
            context: Additional context (lesson info, etc.)
            user_profile: User's profile for style preferences
            
        Returns:
            Tuple of (system_prompt, user_prompt)
        """
        pass
    
    def execute(
        self,
        selected_text: str,
        context: Optional[Dict[str, Any]] = None,
        user_profile=None
    ) -> Dict[str, Any]:
        """
        Execute the tool on the selected text.
        
        Args:
            selected_text: Text to transform
            context: Additional context
            user_profile: User's profile
            
        Returns:
            Dictionary with 'content' and metadata
        """
        # Build prompts
        system_prompt, user_prompt = self.build_prompt(
            selected_text, context, user_profile
        )
        
        # Use safe prompt construction
        result = construct_safe_prompt(
            base_system_prompt=system_prompt,
            core_user_prompt=user_prompt,
            profile=user_profile
        )
        
        # Call AI provider
        ai_provider = get_ai_provider()
        response = ai_provider.generate_content(
            messages=result['messages']
        )
        
        return {
            'content': response.get('content', ''),
            'tool_name': self.name,
            'tokens_used': result['total_tokens'],
            'success': True
        }


class SummarizeTool(BaseTool):
    """Tool for condensing content into concise summaries."""
    
    name = "summarize"
    description = "Condense the selected text into a concise summary"
    
    def build_prompt(
        self,
        selected_text: str,
        context: Optional[Dict[str, Any]] = None,
        user_profile=None
    ) -> tuple[str, str]:
        system_prompt = (
            "You are an expert at creating concise, accurate summaries. "
            "Your task is to condense the provided text while preserving all key information. "
            "Focus on main ideas, important facts, and essential concepts. "
            "Remove redundancy and unnecessary details."
        )
        
        user_prompt = (
            f"Summarize the following text concisely:\n\n"
            f"--- TEXT TO SUMMARIZE ---\n"
            f"{selected_text}\n"
            f"--- END TEXT ---\n\n"
            f"Provide a clear, concise summary that captures the essential information."
        )
        
        return system_prompt, user_prompt


class SimplifyTool(BaseTool):
    """Tool for simplifying complex content (ELI5 style)."""
    
    name = "simplify"
    description = "Simplify complex text using plain language"
    
    def build_prompt(
        self,
        selected_text: str,
        context: Optional[Dict[str, Any]] = None,
        user_profile=None
    ) -> tuple[str, str]:
        system_prompt = (
            "You are an expert at explaining complex concepts in simple terms. "
            "Your task is to rewrite the provided text using plain language that anyone can understand. "
            "Use simple words, short sentences, and everyday examples. "
            "Avoid jargon and technical terms unless absolutely necessary, and explain them if used. "
            "Think 'Explain Like I'm 5' but maintain accuracy."
        )
        
        user_prompt = (
            f"Simplify the following text using plain, easy-to-understand language:\n\n"
            f"--- TEXT TO SIMPLIFY ---\n"
            f"{selected_text}\n"
            f"--- END TEXT ---\n\n"
            f"Rewrite this in simple terms that anyone can understand."
        )
        
        return system_prompt, user_prompt


class QuizGeneratorTool(BaseTool):
    """Tool for generating quiz questions from content."""
    
    name = "generate_quiz"
    description = "Generate a multiple-choice question from the selected text"
    
    def build_prompt(
        self,
        selected_text: str,
        context: Optional[Dict[str, Any]] = None,
        user_profile=None
    ) -> tuple[str, str]:
        system_prompt = (
            "You are an expert at creating educational quiz questions. "
            "Your task is to generate ONE high-quality multiple-choice question (MCQ) "
            "based on the provided text. The question should test understanding, not just memorization. "
            "Provide 4 options (A, B, C, D) with only one correct answer. "
            "Make distractors (wrong answers) plausible but clearly incorrect. "
            "Respond ONLY with a JSON object in this exact format:\n"
            "{\n"
            '  "question": "The question text",\n'
            '  "options": {\n'
            '    "A": "First option",\n'
            '    "B": "Second option",\n'
            '    "C": "Third option",\n'
            '    "D": "Fourth option"\n'
            '  },\n'
            '  "correct_answer": "A",\n'
            '  "explanation": "Why this is the correct answer"\n'
            "}"
        )
        
        user_prompt = (
            f"Generate a multiple-choice question based on this text:\n\n"
            f"--- SOURCE TEXT ---\n"
            f"{selected_text}\n"
            f"--- END TEXT ---\n\n"
            f"Create ONE well-crafted MCQ with 4 options."
        )
        
        return system_prompt, user_prompt


class ExpandTool(BaseTool):
    """Tool for expanding brief content with more details."""
    
    name = "expand"
    description = "Expand the text with more details and examples"
    
    def build_prompt(
        self,
        selected_text: str,
        context: Optional[Dict[str, Any]] = None,
        user_profile=None
    ) -> tuple[str, str]:
        system_prompt = (
            "You are an expert educator who excels at elaborating on concepts. "
            "Your task is to expand the provided text with more details, examples, and explanations. "
            "Add relevant examples, analogies, and context to make the content more comprehensive. "
            "Maintain the original meaning while providing deeper insight."
        )
        
        user_prompt = (
            f"Expand the following text with more details and examples:\n\n"
            f"--- TEXT TO EXPAND ---\n"
            f"{selected_text}\n"
            f"--- END TEXT ---\n\n"
            f"Provide a more detailed, comprehensive version with examples."
        )
        
        return system_prompt, user_prompt


class ToolRegistry:
    """
    Registry for all available tools.
    
    Implements the Registry Pattern for easy tool discovery and execution.
    """
    
    _tools: Dict[str, BaseTool] = {}
    
    @classmethod
    def register(cls, tool: BaseTool):
        """Register a tool in the registry."""
        cls._tools[tool.name] = tool
    
    @classmethod
    def get(cls, tool_name: str) -> Optional[BaseTool]:
        """Get a tool by name."""
        return cls._tools.get(tool_name)
    
    @classmethod
    def get_all(cls) -> Dict[str, BaseTool]:
        """Get all registered tools."""
        return cls._tools.copy()
    
    @classmethod
    def list_tools(cls) -> list[Dict[str, str]]:
        """List all available tools with metadata."""
        return [
            {
                'name': tool.name,
                'description': tool.description
            }
            for tool in cls._tools.values()
        ]


# Register all tools
ToolRegistry.register(SummarizeTool())
ToolRegistry.register(SimplifyTool())
ToolRegistry.register(QuizGeneratorTool())
ToolRegistry.register(ExpandTool())
