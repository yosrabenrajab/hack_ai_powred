def get_course_structure_schema() -> dict:
    """Returns the JSON schema for the course structure generation response."""
    return {
        "name": "course_structure_response",
        "strict": "true",
        "schema": {
            "type": "object",
            "properties": {
                "units": {
                    "type": "array",
                    "description": "A list of the main units or modules of the course.",
                    "items": {
                        "type": "object",
                        "properties": {
                            "title": {
                                "type": "string",
                                "description": "The title of the unit.",
                            },
                            "lessons": {
                                "type": "array",
                                "description": "A list of lessons within this unit.",
                                "items": {
                                    "type": "object",
                                    "properties": {
                                        "title": {
                                            "type": "string",
                                            "description": "The title of the lesson.",
                                        }
                                    },
                                    "required": ["title"],
                                },
                            },
                        },
                        "required": ["title", "lessons"],
                    },
                }
            },
            "required": ["units"],
        },
    }


def get_unit_generation_schema() -> dict:
    """Returns the JSON schema for the unit generation response."""
    return {
        "name": "unit_generation_response",
        "strict": "true",
        "schema": {
            "type": "object",
            "properties": {
                "units": {
                    "type": "array",
                    "description": "A list of units within this unit.",
                    "items": {
                        "type": "object",
                        "properties": {
                            "title": {
                                "type": "string",
                                "description": "A short, concise title for the unit (less than 200 characters).",
                            },
                            "description": {
                                "type": "string",
                                "description": "A single sentence describing the unit.",
                            },
                        },
                        "required": ["title", "description"],
                    },
                }
            },
            "required": ["units"],
        },
    }


def get_lesson_generation_schema() -> dict:
    """Returns the JSON schema for the lesson generation response."""
    # --- FIX STARTS HERE ---
    # The root of the response should be an object with a "lessons" key,
    # which contains the array of lesson objects.
    return {
        "name": "lesson_generation_response",
        "strict": "true",
        "schema": {
            "type": "object",
            "properties": {
                "lessons": {
                    "type": "array",
                    "description": "A list of lessons for the given unit.",
                    "items": {
                        "type": "object",
                        "properties": {
                            "title": {
                                "type": "string",
                                "description": "A short, concise title for the lesson (less than 200 characters).",
                            },
                            "description": {
                                "type": "string",
                                "description": "A brief, one-sentence description of what the lesson covers.",
                            },
                        },
                        "required": ["title", "description"],
                    },
                }
            },
            "required": ["lessons"],
        },
    }
