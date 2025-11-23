import json
import requests
from django.conf import settings
from .base import AIGenerationProvider
from .. import prompts, schemas


class LocalQwenProvider(AIGenerationProvider):

    def _make_api_call(
        self, system_prompt: str, user_prompt: str, json_schema: dict
    ) -> dict:
        api_url = settings.LOCAL_AI_API_URL
        model_name = settings.LOCAL_AI_MODEL_NAME

        payload = {
            "model": model_name,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            "response_format": {"type": "json_schema", "json_schema": json_schema},
            "temperature": 0.5,
        }

        # Debug log for outgoing request
        print("\n" + "=" * 50)
        print(">>> SENDING REQUEST TO LOCAL AI MODEL")
        print(f"URL: {api_url}")
        print("PAYLOAD:")
        print(json.dumps(payload, indent=2, ensure_ascii=False))
        print("=" * 50 + "\n")

        try:
            # Timeout after 5 minutes
            response = requests.post(api_url, json=payload, timeout=300)

            # Debug log for response status
            print(f"<<< RECEIVED RESPONSE: STATUS {response.status_code}")

            # Check for HTTP errors
            response.raise_for_status()

            # Parse JSON response
            response_json = response.json()

            # Debug log for raw response
            print("--- RAW RESPONSE ---")
            print(json.dumps(response_json, indent=2, ensure_ascii=False))
            print("-------------------")

            # Validate response structure
            if "choices" not in response_json or not response_json["choices"]:
                print(
                    "[AI Provider Error]: Unexpected response structure - missing 'choices'"
                )
                return {}

            message = response_json["choices"][0].get("message", {})
            content_string = message.get("content", "")

            if not content_string:
                print("[AI Provider Error]: Empty content in response")
                return {}

            # Clean up the content string if it's wrapped in markdown code blocks
            if content_string.strip().startswith("```json"):
                content_string = content_string.strip()[
                    7:
                ].strip()  # Remove leading ```json
                if content_string.endswith("```"):
                    content_string = content_string[:-3].strip()  # Remove trailing ```

            # Parse the JSON content
            try:
                return json.loads(content_string)
            except json.JSONDecodeError as e:
                print(f"[AI Provider Error]: Failed to parse JSON content: {e}")
                print(f"Content (first 200 chars): {content_string[:200]}...")
                return {}

        except requests.exceptions.ConnectionError as e:
            print(
                f"\n[AI Provider Connection Error]: Could not connect to Local AI at {api_url}"
            )
            print(f"Error details: {str(e)}")
            print(
                "Please ensure LM Studio (or your AI server) is running and listening on this port."
            )
            return {}

        except requests.exceptions.Timeout:
            print(
                f"[AI Provider Timeout Error]: Request to {api_url} timed out after 300 seconds"
            )
            return {}

        except requests.exceptions.HTTPError as e:
            status_code = (
                e.response.status_code
                if hasattr(e, "response") and e.response
                else "unknown"
            )
            print(f"[AI Provider HTTP Error {status_code}]: {str(e)}")
            if hasattr(e, "response") and e.response:
                try:
                    error_details = e.response.json()
                    print(f"Error details: {json.dumps(error_details, indent=2)}")
                except:
                    print(f"Response text: {getattr(e.response, 'text', '')[:500]}...")
            return {}

        except requests.exceptions.RequestException as e:
            print(f"[AI Provider Request Error]: {str(e)}")
            return {}

        except Exception as e:
            print(f"[AI Provider Unexpected Error]: {str(e)}")
            import traceback

            traceback.print_exc()
            return {}

    # --- FIX: Rename this method to match the abstract method in base.py ---

    def generate_units(self, course, profile) -> list:
        """
        Generates and returns a list of units for a course.
        """
        system_prompt, user_prompt = prompts.build_unit_generation_prompt(
            course, profile
        )
        json_schema = (
            schemas.get_unit_generation_schema()
        )  # Renamed schema function for clarity

        response_data = self._make_api_call(system_prompt, user_prompt, json_schema)

        return response_data.get("units", [])

    # --- FIX: Rename this method to match the abstract method in base.py ---
    def generate_lessons_for_unit(self, course, profile, unit) -> list:
        """
        Generates and returns a list of lessons for a specific unit.
        """
        system_prompt, user_prompt = prompts.build_lesson_generation_prompt(
            course, profile, unit
        )
        json_schema = (
            schemas.get_lesson_generation_schema()
        )  # Renamed schema function for clarity

        response_data = self._make_api_call(system_prompt, user_prompt, json_schema)

        return response_data.get("lessons", [])

    def generate_lesson_plan(self, course, profile, unit, lesson) -> list:
        """Generates and returns a list of component plans (type and description)."""
        system_prompt, user_prompt = prompts.build_lesson_plan_prompt(
            course, profile, unit, lesson
        )
        json_schema = schemas.get_lesson_plan_schema()

        response_data = self._make_api_call(system_prompt, user_prompt, json_schema)

        return response_data.get("components", [])

    def generate_component_content(self, course, profile, unit, lesson, component_plan) -> dict:
        """Generates content for a single component based on its plan."""
        component_type = component_plan.get("type")
        component_description = component_plan.get("description")
        
        system_prompt, user_prompt = prompts.build_component_content_prompt(
            course, profile, unit, lesson, component_type, component_description
        )
        json_schema = schemas.get_component_content_schema(component_type)

        content_data = self._make_api_call(system_prompt, user_prompt, json_schema)
        
        # Ensure the type is included in the result, as some schemas might not strictly enforce it in the output
        content_data["type"] = component_type
        return content_data

    def generate_content(self, messages: list) -> dict:
        """
        Generate content from a list of messages (for tools and chat).
        
        Args:
            messages: List of message dicts with 'role' and 'content' keys
            
        Returns:
            Dict with 'content' key containing the AI response
        """
        api_url = settings.LOCAL_AI_API_URL
        model_name = settings.LOCAL_AI_MODEL_NAME

        payload = {
            "model": model_name,
            "messages": messages,
            "temperature": 0.7,
        }

        try:
            response = requests.post(api_url, json=payload, timeout=300)
            response.raise_for_status()
            response_json = response.json()

            if "choices" not in response_json or not response_json["choices"]:
                print("[AI Provider Error]: Unexpected response structure")
                return {"content": "I apologize, but I encountered an error generating a response."}

            message = response_json["choices"][0].get("message", {})
            content = message.get("content", "")

            # Clean up the content - remove <think> tags and markdown code blocks
            content = self._clean_response_content(content)

            return {"content": content}

        except Exception as e:
            print(f"[AI Provider Error]: {str(e)}")
            return {"content": "I apologize, but I encountered an error. Please try again."}

    def _clean_response_content(self, content: str) -> str:
        """
        Clean AI response content by removing unwanted tags and formatting.
        
        Args:
            content: Raw content from AI
            
        Returns:
            Cleaned content
        """
        import re
        
        # Remove <think>...</think> tags and their content
        content = re.sub(r'<think>.*?</think>', '', content, flags=re.DOTALL)
        
        # Remove markdown code blocks (```json ... ```)
        if content.strip().startswith("```json"):
            content = content.strip()[7:].strip()  # Remove leading ```json
            if content.endswith("```"):
                content = content[:-3].strip()  # Remove trailing ```
        elif content.strip().startswith("```"):
            content = content.strip()[3:].strip()  # Remove leading ```
            if content.endswith("```"):
                content = content[:-3].strip()  # Remove trailing ```
        
        # Remove extra whitespace
        content = content.strip()
        
        return content

