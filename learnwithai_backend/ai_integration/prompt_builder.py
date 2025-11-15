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
