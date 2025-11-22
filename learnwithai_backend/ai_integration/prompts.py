from .prompt_builder import format_model_instance_for_prompt


def build_unit_generation_prompt(course, profile) -> tuple[str, str]:
    """Builds prompts for generating course units."""
    system_prompt = (
        "You are an expert instructional designer. Your task is to generate a list of unit titles and a brief, "
        "one-sentence description for each unit based on the provided course and user profile data. "
        "The number of units should be between 4 and 12. "
        "The title should be short and concise (less than 200 characters). The description should be a single sentence. "
        "Respond ONLY with the JSON object. Do not add explanations."
    )

    course_details = format_model_instance_for_prompt(course, "Course")
    profile_details = format_model_instance_for_prompt(profile, "User Profile")

    user_prompt = (
        f"Based on the following data, generate the main units for the course.\n\n"
        f"{course_details}\n\n"
        f"{profile_details}"
    )
    return system_prompt, user_prompt


def build_lesson_generation_prompt(course, profile, unit) -> tuple[str, str]:
    """Builds prompts for generating lessons for a specific unit."""
    system_prompt = (
        "You are an expert instructional designer. Given the details of a course, a user's profile, and a specific unit, "
        "your task is to generate a list of lesson titles and brief descriptions for that unit. "
        "Each unit should have between 3 and 7 lessons. "
        "The title should be short and concise (less than 200 characters). The description should be a single sentence. "
        "Respond ONLY with the JSON object. Do not add explanations."
    )

    course_details = format_model_instance_for_prompt(course, "Course")
    profile_details = format_model_instance_for_prompt(profile, "User Profile")
    unit_details = f"--- Current Unit Data ---\n- Title: {unit.title}\n- Description: {unit.description}"

    user_prompt = (
        f"Based on the following data, generate the lessons for the specified unit.\n\n"
        f"{course_details}\n\n"
        f"{profile_details}\n\n"
        f"{unit_details}"
    )
    return system_prompt, user_prompt

from .components_registry import ComponentRegistry

def build_lesson_plan_prompt(course, profile, unit, lesson) -> tuple[str, str]:
    """Builds prompts for generating the lesson plan (list of components)."""
    
    # Dynamically build the list of supported components
    components_info = []
    for comp in ComponentRegistry.get_all():
        components_info.append(f"- {comp.type}: {comp.description}")
    components_str = "\n".join(components_info)

    system_prompt = (
        "You are an expert curriculum developer. Your task is to plan the structure of a specific lesson by creating a list of components. "
        "Do NOT generate the actual content yet, just the type of component and a brief description of what it should contain. "
        "Create a logical flow that engages the learner.\n\n"
        "Supported Components:\n"
        f"{components_str}\n\n"
        "Respond ONLY with the JSON object containing the list of components."
    )
    
    course_details = format_model_instance_for_prompt(course, "Course")
    profile_details = format_model_instance_for_prompt(profile, "User Profile")
    unit_details = f"--- Current Unit Data ---\n- Title: {unit.title}\n- Description: {unit.description}"
    lesson_details = f"--- Current Lesson to Generate ---\n- Title: {lesson.title}\n- Description: {lesson.description}"
    
    user_prompt = (
        f"Plan the components for the following lesson.\n\n"
        f"{course_details}\n\n"
        f"{profile_details}\n\n"
        f"{unit_details}\n\n"
        f"{lesson_details}"
    )
    return system_prompt, user_prompt

def build_component_content_prompt(course, profile, unit, lesson, component_type, component_description) -> tuple[str, str]:
    """Builds prompts for generating the content of a single component."""
    
    component_def = ComponentRegistry.get(component_type)
    specific_rules = component_def.prompt_rules if component_def else ""

    system_prompt = (
        f"You are an expert content creator. Your task is to generate the content for a specific '{component_type}' component of a lesson. "
        f"Description of this component: {component_description}\n"
        f"Rules for this component type: {specific_rules}\n"
        "Respond ONLY with the JSON object matching the component's schema."
    )
    
    course_details = format_model_instance_for_prompt(course, "Course")
    # profile_details = format_model_instance_for_prompt(profile, "User Profile") # Maybe less relevant for single component, but good for context
    lesson_context = f"--- Lesson Context ---\nCourse: {course.title}\nUnit: {unit.title}\nLesson: {lesson.title}\nLesson Description: {lesson.description}"
    
    user_prompt = (
        f"Generate the content for this '{component_type}' component.\n\n"
        f"{lesson_context}\n\n"
        f"Component Description: {component_description}"
    )
    return system_prompt, user_prompt