from django.db import models
from django.db.models.fields.related import ManyToOneRel, ManyToManyRel


def format_model_instance_for_prompt(
    instance: models.Model, model_name: str, exclude_fields: list = None
) -> str:
    """
    Dynamically creates a string representation of a Django model instance for use in prompts.
    """
    if exclude_fields is None:
        exclude_fields = [
            "id",
            "created_at",
            "updated_at",
            "owner_id",
            "password",
            "last_login",
            "is_superuser",
            "is_staff",
            "is_active",
            "date_joined",
        ]

    parts = [f"--- {model_name} Data ---"]
    for field in instance._meta.get_fields():
        # Check if the field is a reverse relation and skip it.
        # These fields point from another model back to this one and don't have a verbose_name.
        if isinstance(field, (ManyToOneRel, ManyToManyRel)):
            continue

        if field.name in exclude_fields:
            continue

        # We only care about fields with actual values
        value = getattr(instance, field.name, None)
        if value is None or value == "" or value == [] or value == {}:
            continue

        # Handle different field types
        if isinstance(field, models.ManyToManyField):
            # For ManyToMany, we list the related items' string representation
            related_items = [str(item) for item in value.all()]
            if related_items:
                parts.append(
                    f"- {field.verbose_name.title()}: {', '.join(related_items)}"
                )
        elif value:
            # For other fields, just use the value
            parts.append(f"- {field.verbose_name.title()}: {value}")

    # Only return a string if there are actual parts to show
    if len(parts) > 1:
        return "\n".join(parts)
    return ""  # Return empty string if no data was formatted


def format_style_rules(profile) -> str:
    """
    Format user's AI style rules for injection into system prompt.
    
    Converts the list of style rules from user feedback into a formatted
    section that can be injected into the system prompt.
    
    Args:
        profile: User's Profile instance with ai_style_rules field
        
    Returns:
        Formatted string with style guidelines, or empty string if no rules
    """
    if not profile or not profile.ai_style_rules:
        return ""
    
    rules = profile.ai_style_rules
    if not rules:
        return ""
    
    # Format rules as numbered list
    formatted_rules = []
    for i, rule in enumerate(rules, 1):
        formatted_rules.append(f"{i}. {rule}")
    
    rules_text = "\n".join(formatted_rules)
    
    return f"""--- CRITICAL STYLE GUIDELINES ---
Based on user feedback, you MUST follow these rules:
{rules_text}
--- END STYLE GUIDELINES ---"""
