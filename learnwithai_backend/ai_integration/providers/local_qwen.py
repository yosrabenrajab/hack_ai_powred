import json
import requests
from django.conf import settings
from .base import AIGenerationProvider
from .. import prompts, schemas

class LocalQwenProvider(AIGenerationProvider):

    def _make_api_call(self, system_prompt: str, user_prompt: str, json_schema: dict) -> dict:
        """
        A private helper method to handle the actual API request and response parsing.
        This prevents code duplication.
        """
        api_url = settings.LOCAL_AI_API_URL
        model_name = settings.LOCAL_AI_MODEL_NAME

        payload = {
            "model": model_name,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            "response_format": { "type": "json_schema", "json_schema": json_schema },
            "temperature": 0.5,
        }

        try:
            response = requests.post(api_url, json=payload, timeout=120)
            response.raise_for_status()
            
            response_json = response.json()
            content_string = response_json['choices'][0]['message']['content']
            
            if content_string.strip().startswith("```json"):
                content_string = content_string.strip()[7:-3]

            return json.loads(content_string)

        except requests.exceptions.RequestException as e:
            print(f"Error communicating with local AI model: {e}")
            return {}
        except (json.JSONDecodeError, KeyError) as e:
            print(f"Error decoding AI response: {e}")
            return {}

    # --- FIX: Rename this method to match the abstract method in base.py ---
    def generate_units(self, course, profile) -> list:
        """
        Generates and returns a list of units for a course.
        """
        system_prompt, user_prompt = prompts.build_unit_generation_prompt(course, profile)
        json_schema = schemas.get_unit_generation_schema() # Renamed schema function for clarity
        
        response_data = self._make_api_call(system_prompt, user_prompt, json_schema)
        
        return response_data.get("units", [])

    # --- FIX: Rename this method to match the abstract method in base.py ---
    def generate_lessons_for_unit(self, course, profile, unit) -> list:
        """
        Generates and returns a list of lessons for a specific unit.
        """
        system_prompt, user_prompt = prompts.build_lesson_generation_prompt(course, profile, unit)
        json_schema = schemas.get_lesson_generation_schema() # Renamed schema function for clarity

        response_data = self._make_api_call(system_prompt, user_prompt, json_schema)
        
        return response_data.get("lessons", [])