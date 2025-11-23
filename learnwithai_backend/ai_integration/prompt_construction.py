"""
Advanced prompt construction with context injection and token management.

This module provides the "assembly line" for building safe, context-aware prompts
that respect token limits while maximizing relevant information.
"""

from typing import List, Dict, Tuple, Optional
from ai_integration.utils import validate_and_truncate, count_tokens
from ai_integration.utils.retrieval import retrieve_lesson_context
from ai_integration.prompt_builder import format_style_rules


def format_asset_chunks(chunks: List[Dict[str, any]]) -> str:
    """
    Format retrieved chunks with clear boundaries and source attribution.
    
    Args:
        chunks: List of chunk dictionaries with 'text', 'asset_name', etc.
        
    Returns:
        Formatted string with clear material boundaries
    """
    if not chunks:
        return ""
    
    parts = [
        "--- REFERENCE MATERIAL START ---",
        "The following text is retrieved from the course assets. Use it to explain the concepts, "
        "but do not mention 'according to the file' explicitly unless necessary.",
        ""
    ]
    
    for i, chunk in enumerate(chunks, 1):
        asset_name = chunk.get('asset_name', 'Unknown')
        asset_type = chunk.get('asset_type', '')
        chunk_index = chunk.get('index', i)
        text = chunk.get('text', '')
        
        parts.append(f"[Asset: {asset_name} (Chunk {chunk_index})]")
        parts.append(text)
        parts.append("")  # Empty line between chunks
    
    parts.append("--- REFERENCE MATERIAL END ---")
    
    return "\n".join(parts)


def construct_safe_prompt(
    base_system_prompt: str,
    core_user_prompt: str,
    profile=None,
    lesson_context: Optional[Dict[str, any]] = None,
    course_assets: Optional[List] = None,
    max_context_chunks: int = 5,
    history: Optional[List[Dict[str, str]]] = None
) -> Dict[str, any]:
    """
    Construct a safe, context-aware prompt that respects token limits.
    
    This is the "assembly line" that:
    1. Prepares system prompt (base + user style rules)
    2. Prepares core user prompt
    3. Calculates available budget
    4. Fills remaining space with relevant context chunks
    5. Validates and truncates if needed
    
    Args:
        base_system_prompt: Base system instructions
        core_user_prompt: Core user question/task
        profile: User's profile (for style rules)
        lesson_context: Dict with 'title' and 'description' for context retrieval
        course_assets: List of Asset instances to retrieve context from
        max_context_chunks: Maximum number of chunks to include
        history: Conversation history (optional)
        
    Returns:
        Dictionary with:
            - 'messages': Final message list for API
            - 'total_tokens': Total token count
            - 'context_chunks_used': Number of chunks included
            - 'truncated': Whether truncation occurred
            - 'truncation_info': Details about truncation
    """
    # Step 1: Build complete system prompt with style rules
    system_prompt_parts = [base_system_prompt]
    
    if profile:
        style_rules = format_style_rules(profile)
        if style_rules:
            system_prompt_parts.append(style_rules)
    
    complete_system_prompt = "\n\n".join(system_prompt_parts)
    
    # Step 2: Retrieve relevant context chunks if lesson context provided
    context_chunks = []
    if lesson_context and course_assets:
        lesson_title = lesson_context.get('title', '')
        lesson_description = lesson_context.get('description', '')
        
        if lesson_title or lesson_description:
            context_chunks = retrieve_lesson_context(
                lesson_title=lesson_title,
                lesson_description=lesson_description,
                course_assets=course_assets,
                top_k=max_context_chunks
            )
    
    # Step 3: Build user prompt with context
    user_prompt_parts = []
    
    # Add context chunks if available
    if context_chunks:
        formatted_context = format_asset_chunks(context_chunks)
        user_prompt_parts.append(formatted_context)
    
    # Add core user prompt
    user_prompt_parts.append(core_user_prompt)
    
    complete_user_prompt = "\n\n".join(user_prompt_parts)
    
    # Step 4: Validate and truncate using token manager
    result = validate_and_truncate(
        system_prompt=complete_system_prompt,
        user_prompt=complete_user_prompt,
        context_data=[],  # Already included in user_prompt
        history=history or []
    )
    
    # Add metadata about context usage
    result['context_chunks_used'] = len(context_chunks)
    result['context_chunks_available'] = len(context_chunks)
    
    return result


def construct_lesson_generation_prompt(
    course,
    profile,
    unit,
    lesson,
    course_assets: Optional[List] = None
) -> Dict[str, any]:
    """
    Construct a safe prompt for lesson content generation with context.
    
    Args:
        course: Course instance
        profile: User's profile
        unit: Unit instance
        lesson: Lesson instance
        course_assets: List of Asset instances for context
        
    Returns:
        Prompt construction result with messages and metadata
    """
    from ai_integration.prompt_builder import format_model_instance_for_prompt
    
    # Base system prompt
    base_system_prompt = (
        "You are an expert educational content creator. Your task is to generate "
        "engaging, accurate, and pedagogically sound lesson content. "
        "Use the provided reference materials to ensure accuracy, but present "
        "the information in your own words tailored to the learner's level."
    )
    
    # Core user prompt
    course_details = format_model_instance_for_prompt(course, "Course")
    unit_details = f"--- Unit ---\nTitle: {unit.title}\nDescription: {unit.description}"
    lesson_details = f"--- Lesson to Generate ---\nTitle: {lesson.title}\nDescription: {lesson.description}"
    
    core_user_prompt = (
        f"Generate content for the following lesson.\n\n"
        f"{course_details}\n\n"
        f"{unit_details}\n\n"
        f"{lesson_details}"
    )
    
    # Lesson context for retrieval
    lesson_context = {
        'title': lesson.title,
        'description': lesson.description
    }
    
    return construct_safe_prompt(
        base_system_prompt=base_system_prompt,
        core_user_prompt=core_user_prompt,
        profile=profile,
        lesson_context=lesson_context,
        course_assets=course_assets,
        max_context_chunks=5
    )


def construct_component_generation_prompt(
    course,
    profile,
    unit,
    lesson,
    component_type: str,
    component_description: str,
    course_assets: Optional[List] = None
) -> Dict[str, any]:
    """
    Construct a safe prompt for component content generation with context.
    
    Args:
        course: Course instance
        profile: User's profile
        unit: Unit instance
        lesson: Lesson instance
        component_type: Type of component to generate
        component_description: Description of what the component should contain
        course_assets: List of Asset instances for context
        
    Returns:
        Prompt construction result with messages and metadata
    """
    from ai_integration.components_registry import ComponentRegistry
    
    component_def = ComponentRegistry.get(component_type)
    specific_rules = component_def.prompt_rules if component_def else ""
    
    # Base system prompt
    base_system_prompt = (
        f"You are an expert content creator. Your task is to generate the content for a "
        f"specific '{component_type}' component of a lesson.\n"
        f"Description of this component: {component_description}\n"
        f"Rules for this component type: {specific_rules}\n"
        "Use the provided reference materials for accuracy. "
        "Respond ONLY with the JSON object matching the component's schema."
    )
    
    # Core user prompt
    lesson_context_text = (
        f"--- Lesson Context ---\n"
        f"Course: {course.title}\n"
        f"Unit: {unit.title}\n"
        f"Lesson: {lesson.title}\n"
        f"Lesson Description: {lesson.description}"
    )
    
    core_user_prompt = (
        f"Generate the content for this '{component_type}' component.\n\n"
        f"{lesson_context_text}\n\n"
        f"Component Description: {component_description}"
    )
    
    # Lesson context for retrieval
    lesson_context = {
        'title': lesson.title,
        'description': lesson.description
    }
    
    return construct_safe_prompt(
        base_system_prompt=base_system_prompt,
        core_user_prompt=core_user_prompt,
        profile=profile,
        lesson_context=lesson_context,
        course_assets=course_assets,
        max_context_chunks=3  # Fewer chunks for component generation
    )
