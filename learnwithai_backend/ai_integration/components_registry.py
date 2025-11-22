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
    prompt_rules="Use appropriate heading levels to structure the lesson logically."
)

# 3. Quote Component
quote_component = ComponentDefinition(
    type="quote",
    description="A quote from a person or source.",
    schema={
        "type": "object",
        "properties": {
            "type": {"const": "quote"},
            "text": {"type": "string", "description": "The quote text."},
            "author": {"type": "string", "description": "The author of the quote (optional)."}
        },
        "required": ["type", "text"]
    },
    prompt_rules="Use quotes to add authority or inspiration. Cite the author if known."
)

# 4. Code Component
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

# 5. Image Component
image_component = ComponentDefinition(
    type="image",
    description="An image to illustrate concepts.",
    schema={
        "type": "object",
        "properties": {
            "type": {"const": "image"},
            "url": {"type": "string", "description": "The URL of the image."},
            "caption": {"type": "string", "description": "Caption for the image (optional)."}
        },
        "required": ["type", "url"]
    },
    prompt_rules="Suggest relevant images. Since you cannot generate actual image files, provide a placeholder URL or a description of what the image should be."
)

# 6. Video Component
video_component = ComponentDefinition(
    type="video",
    description="A video to demonstrate concepts.",
    schema={
        "type": "object",
        "properties": {
            "type": {"const": "video"},
            "url": {"type": "string", "description": "The URL of the video."}
        },
        "required": ["type", "url"]
    },
    prompt_rules="Suggest relevant educational videos (e.g., YouTube)."
)

# 7. Audio Component
audio_component = ComponentDefinition(
    type="audio",
    description="An audio clip.",
    schema={
        "type": "object",
        "properties": {
            "type": {"const": "audio"},
            "url": {"type": "string", "description": "The URL of the audio file."}
        },
        "required": ["type", "url"]
    },
    prompt_rules="Suggest relevant audio clips."
)

# 8. List Component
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

# 9. Table Component
table_component = ComponentDefinition(
    type="table",
    description="A table to display structured data.",
    schema={
        "type": "object",
        "properties": {
            "type": {"const": "table"},
            "headers": {"type": "array", "items": {"type": "string"}, "description": "Table headers."},
            "rows": {"type": "array", "items": {"type": "array", "items": {"type": "string"}}, "description": "Table rows."}
        },
        "required": ["type", "headers", "rows"]
    },
    prompt_rules="Use tables to compare items or show structured data."
)

# 10. Alert Component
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

# 11. Divider Component
divider_component = ComponentDefinition(
    type="divider",
    description="A visual separator between sections.",
    schema={
        "type": "object",
        "properties": {
            "type": {"const": "divider"}
        },
        "required": ["type"]
    },
    prompt_rules="Use dividers to separate distinct sections."
)

# 12. Question MCQ Component
question_mcq_component = ComponentDefinition(
    type="question_mcq",
    description="A multiple-choice question.",
    schema={
        "type": "object",
        "properties": {
            "type": {"const": "question_mcq"},
            "prompt": {"type": "string", "description": "The question text."},
            "options": {"type": "array", "items": {"type": "string"}, "description": "List of options."},
            "correct_index": {"type": "integer", "description": "Index of the correct option (0-based)."}
        },
        "required": ["type", "prompt", "options", "correct_index"]
    },
    prompt_rules="Create a multiple-choice question to test understanding."
)

# 13. Question True/False Component
question_truefalse_component = ComponentDefinition(
    type="question_truefalse",
    description="A true/false question.",
    schema={
        "type": "object",
        "properties": {
            "type": {"const": "question_truefalse"},
            "prompt": {"type": "string", "description": "The question text."},
            "correct": {"type": "boolean", "description": "True if the statement is true, False otherwise."}
        },
        "required": ["type", "prompt", "correct"]
    },
    prompt_rules="Create a true/false question to test understanding."
)

# 14. Question Open Component
question_open_component = ComponentDefinition(
    type="question_open",
    description="An open-ended question.",
    schema={
        "type": "object",
        "properties": {
            "type": {"const": "question_open"},
            "prompt": {"type": "string", "description": "The question text."},
            "expected_keywords": {"type": "array", "items": {"type": "string"}, "description": "Keywords expected in the answer."}
        },
        "required": ["type", "prompt", "expected_keywords"]
    },
    prompt_rules="Create an open-ended question to encourage thought."
)

# 15. Input Text Component
input_text_component = ComponentDefinition(
    type="input_text",
    description="A text input field for user response.",
    schema={
        "type": "object",
        "properties": {
            "type": {"const": "input_text"},
            "placeholder": {"type": "string", "description": "Placeholder text (optional)."}
        },
        "required": ["type"]
    },
    prompt_rules="Use for short answer inputs."
)

# 16. Input Number Component
input_number_component = ComponentDefinition(
    type="input_number",
    description="A number input field.",
    schema={
        "type": "object",
        "properties": {
            "type": {"const": "input_number"},
            "min": {"type": "number", "description": "Minimum value (optional)."},
            "max": {"type": "number", "description": "Maximum value (optional)."}
        },
        "required": ["type"]
    },
    prompt_rules="Use for numerical inputs."
)

# 17. Input Code Component
input_code_component = ComponentDefinition(
    type="input_code",
    description="A code input field.",
    schema={
        "type": "object",
        "properties": {
            "type": {"const": "input_code"},
            "language": {"type": "string", "description": "Programming language."}
        },
        "required": ["type", "language"]
    },
    prompt_rules="Use for coding exercises."
)

# 18. Exercise Component
exercise_component = ComponentDefinition(
    type="exercise",
    description="A practical exercise description.",
    schema={
        "type": "object",
        "properties": {
            "type": {"const": "exercise"},
            "prompt": {"type": "string", "description": "The exercise instructions."}
        },
        "required": ["type", "prompt"]
    },
    prompt_rules="Describe a practical exercise for the student to perform."
)

# 19. Example Component
example_component = ComponentDefinition(
    type="example",
    description="An illustrative example.",
    schema={
        "type": "object",
        "properties": {
            "type": {"const": "example"},
            "text": {"type": "string", "description": "The example content."}
        },
        "required": ["type", "text"]
    },
    prompt_rules="Provide a concrete example to clarify a concept."
)

# 20. Stepper Component
stepper_component = ComponentDefinition(
    type="stepper",
    description="A step-by-step guide.",
    schema={
        "type": "object",
        "properties": {
            "type": {"const": "stepper"},
            "steps": {
                "type": "array",
                "items": {
                    "type": "object",
                    "properties": {
                        "title": {"type": "string"},
                        "text": {"type": "string"}
                    },
                    "required": ["title", "text"]
                },
                "description": "List of steps."
            }
        },
        "required": ["type", "steps"]
    },
    prompt_rules="Break down a complex process into steps."
)

# 21. Link Component
link_component = ComponentDefinition(
    type="link",
    description="A hyperlink to external resources.",
    schema={
        "type": "object",
        "properties": {
            "type": {"const": "link"},
            "url": {"type": "string", "description": "The URL."},
            "text": {"type": "string", "description": "The link text."}
        },
        "required": ["type", "url", "text"]
    },
    prompt_rules="Provide helpful external links."
)

# 22. Embed Component
embed_component = ComponentDefinition(
    type="embed",
    description="Embedded content (e.g., YouTube, Maps).",
    schema={
        "type": "object",
        "properties": {
            "type": {"const": "embed"},
            "provider": {"type": "string", "enum": ["youtube", "vimeo", "maps", "custom"], "description": "The provider."},
            "url": {"type": "string", "description": "The embed URL."}
        },
        "required": ["type", "provider", "url"]
    },
    prompt_rules="Embed relevant content like a YouTube video."
)

# Register all components
components_list = [
    text_component, heading_component, quote_component, code_component, 
    image_component, video_component, audio_component, list_component, 
    table_component, alert_component, divider_component, 
    question_mcq_component, question_truefalse_component, question_open_component,
    input_text_component, input_number_component, input_code_component,
    exercise_component, example_component, stepper_component, 
    link_component, embed_component
]

for component in components_list:
    ComponentRegistry.register(component)
