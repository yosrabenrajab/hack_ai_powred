from dataclasses import dataclass
from typing import Dict, Any, List

@dataclass
class ComponentDefinition:
    type: str
    description: str
    schema: Dict[str, Any]
    prompt_rules: str

class ComponentRegistry:
    _registry: Dict[str, ComponentDefinition] = {}

    @classmethod
    def register(cls, component: ComponentDefinition):
        cls._registry[component.type] = component

    @classmethod
    def get(cls, component_type: str) -> ComponentDefinition:
        return cls._registry.get(component_type)

    @classmethod
    def get_all(cls) -> List[ComponentDefinition]:
        return list(cls._registry.values())
    
    @classmethod
    def get_supported_types(cls) -> List[str]:
        return list(cls._registry.keys())

# --- Define Components ---

# 1. Text Component
text_component = ComponentDefinition(
    type="text",
    description="Standard paragraph text for explanations, introductions, or details.",
    schema={
        "type": "object",
        "properties": {
            "type": {"const": "text"},
            "text": {"type": "string", "description": "The paragraph content."}
        },
        "required": ["type", "text"]
    },
    prompt_rules="Write clear, concise, and engaging text. Use markdown for emphasis if needed."
)

# 2. Heading Component
heading_component = ComponentDefinition(
    type="heading",
    description="Section headings to organize content.",
    schema={
        "type": "object",
        "properties": {
            "type": {"const": "heading"},
            "level": {"type": "integer", "enum": [1, 2, 3, 4], "description": "Heading level (1-4)"},
            "text": {"type": "string", "description": "The heading text."}
        },
        "required": ["type", "level", "text"]
    },
    prompt_rules="Use appropriate heading levels to structure the lesson logically. Level 1 is for main titles, 2 for sections, etc."
)

# 3. Code Component
code_component = ComponentDefinition(
    type="code",
    description="Code snippets or examples.",
    schema={
        "type": "object",
        "properties": {
            "type": {"const": "code"},
            "language": {"type": "string", "description": "Programming language (e.g., python, javascript)"},
            "code": {"type": "string", "description": "The code snippet."}
        },
        "required": ["type", "language", "code"]
    },
    prompt_rules="Provide working, well-commented code examples. Specify the correct language."
)

# 4. List Component
list_component = ComponentDefinition(
    type="list",
    description="Bulleted or numbered lists.",
    schema={
        "type": "object",
        "properties": {
            "type": {"const": "list"},
            "ordered": {"type": "boolean", "description": "True for numbered list, False for bulleted."},
            "items": {"type": "array", "items": {"type": "string"}, "description": "List items."}
        },
        "required": ["type", "ordered", "items"]
    },
    prompt_rules="Use lists for steps, features, or key points. Keep items concise."
)

# 5. Alert Component
alert_component = ComponentDefinition(
    type="alert",
    description="Important notes, warnings, or tips.",
    schema={
        "type": "object",
        "properties": {
            "type": {"const": "alert"},
            "variant": {"type": "string", "enum": ["info", "warning", "error", "success"], "description": "Alert style."},
            "text": {"type": "string", "description": "The alert content."}
        },
        "required": ["type", "variant", "text"]
    },
    prompt_rules="Use alerts sparingly for critical information, tips, or warnings."
)

# Register all components
ComponentRegistry.register(text_component)
ComponentRegistry.register(heading_component)
ComponentRegistry.register(code_component)
ComponentRegistry.register(list_component)
ComponentRegistry.register(alert_component)
