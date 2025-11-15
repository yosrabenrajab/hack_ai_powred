from abc import ABC, abstractmethod

class AIGenerationProvider(ABC):
    @abstractmethod
    def generate_units(self, course, profile) -> list:
        pass

    @abstractmethod
    def generate_lessons_for_unit(self, course, profile, unit) -> list:
        pass