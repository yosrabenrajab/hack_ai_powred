from django.conf import settings
from django.utils.module_loading import import_string
from .providers.base import AIGenerationProvider

def get_ai_provider() -> AIGenerationProvider:
    """
    Factory function to get the configured AI provider instance.
    """
    provider_path = settings.AI_PROVIDER
    ProviderClass = import_string(provider_path)
    return ProviderClass()

ai_provider = get_ai_provider()