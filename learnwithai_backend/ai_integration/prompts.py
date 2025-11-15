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
