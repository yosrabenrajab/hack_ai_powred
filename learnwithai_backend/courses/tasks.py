from django_q.tasks import async_task, result
from ai_integration.services import ai_provider
from .models import Course, Unit, Lesson
from profiles.models import Profile


def generate_course_units_task(course_id: str):
    try:
        course = Course.objects.get(id=course_id)
        profile = Profile.objects.get(user=course.owner)

        course.status = Course.GenerationStatus.GENERATING_UNITS
        course.save()

        # Call the AI provider to get unit data
        units_data = ai_provider.generate_units(course, profile)

        if not units_data:
            raise ValueError("AI provider returned no units.")

        # Create Unit objects in the database
        created_units = []
        for i, unit_data in enumerate(units_data):
            # --- FIX STARTS HERE: Truncate data before saving ---
            # Get the max_length from the model field itself to be robust (DRY)
            title_max_length = Unit._meta.get_field("title").max_length
            desc_max_length = Unit._meta.get_field("description").max_length

            truncated_title = unit_data.get("title", f"Unit {i+1}")[:title_max_length]
            truncated_desc = unit_data.get("description", "")[:desc_max_length]

            unit = Unit.objects.create(
                course=course,
                title=truncated_title,
                description=truncated_desc,
                order=i + 1,
            )
            # --- FIX ENDS HERE ---
            created_units.append(unit)

        course.status = Course.GenerationStatus.GENERATING_LESSONS
        course.save()

        # Chain the next task for each created unit
        for unit in created_units:
            async_task("courses.tasks.generate_unit_lessons_task", course.id, unit.id)

    except Exception as e:
        print(f"Error in generate_course_units_task for course {course_id}: {e}")
        Course.objects.filter(id=course_id).update(
            status=Course.GenerationStatus.FAILED
        )


def generate_unit_lessons_task(course_id: str, unit_id: str):
    try:
        course = Course.objects.get(id=course_id)
        unit = Unit.objects.get(id=unit_id)
        profile = Profile.objects.get(user=course.owner)

        lessons_data = ai_provider.generate_lessons_for_unit(course, profile, unit)

        if not lessons_data:
            raise ValueError(f"AI provider returned no lessons for unit {unit_id}.")

        for i, lesson_data in enumerate(lessons_data):
            # --- FIX STARTS HERE: Truncate data before saving ---
            title_max_length = Lesson._meta.get_field("title").max_length
            desc_max_length = Lesson._meta.get_field("description").max_length

            truncated_title = lesson_data.get("title", f"Lesson {i+1}")[
                :title_max_length
            ]
            truncated_desc = lesson_data.get("description", "")[:desc_max_length]

            Lesson.objects.create(
                unit=unit,
                title=truncated_title,
                description=truncated_desc,
                order=i + 1,
            )
            # --- FIX ENDS HERE ---

        # Check if all units for this course have lessons now
        # This is a simple check; a more robust system might use counters or signals
        total_units = course.units.count()
        units_with_lessons = course.units.exclude(lessons__isnull=True).count()
        if total_units == units_with_lessons:
            course.status = Course.GenerationStatus.COMPLETED
            course.save()

    except Exception as e:
        print(f"Error in generate_unit_lessons_task for unit {unit_id}: {e}")
        Course.objects.filter(id=course_id).update(
            status=Course.GenerationStatus.FAILED
        )
