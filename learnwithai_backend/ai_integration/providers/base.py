from abc import ABC, abstractmethod

class AIGenerationProvider(ABC):
    @abstractmethod
    def generate_units(self, course, profile) -> list:
        pass

    @abstractmethod
    def generate_lessons_for_unit(self, course, profile, unit) -> list:
        pass
    
    @abstractmethod
    def generate_lesson_plan(self, course, profile, unit, lesson) -> list:
        """Generates a list of component plans (type and description)."""
        pass

    @abstractmethod
    def generate_component_content(self, course, profile, unit, lesson, component_plan) -> dict:
        """Generates content for a single component."""
        pass