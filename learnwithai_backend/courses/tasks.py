from django_q.tasks import async_task, result, Chain
from ai_integration.services import ai_provider
from profiles.models import Profile
from .models import Course, Unit, Lesson


def generate_course_units_task(course_id: str):
    """
    Task to generate the units for a newly created course.
    This is the first task in the generation chain.
    """
    try:
        course = Course.objects.get(id=course_id)
        profile = Profile.objects.get(user=course.owner)

        course.status = Course.GenerationStatus.GENERATING_UNITS
        course.save()

        print(f"Starting unit generation for course: {course.title} ({course_id})")
        units_data = ai_provider.generate_units(course, profile)

        if not units_data:
            raise ValueError("AI provider returned no units.")

        print(f"AI returned {len(units_data)} units. Creating them in DB...")
        created_units = []
        for i, unit_data in enumerate(units_data):
            # Truncate data defensively before saving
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
            created_units.append(unit)

        course.status = Course.GenerationStatus.GENERATING_LESSONS
        course.save()

        # If units were created, build and execute a task chain for lessons
        if created_units:
            # Create a new Chain instance
            chain_instance = Chain()

            for unit in created_units:
                # Add a task to generate lessons for each unit
                chain_instance.append(
                    "courses.tasks.generate_unit_lessons_task", course.id, unit.id
                )

            # Add the final task to mark the course as completed
            chain_instance.append(
                "courses.tasks.mark_course_as_completed_task", course.id
            )

            print(
                f"Chaining {chain_instance.length()} tasks for lesson generation and completion."
            )

            # Run the chain
            chain_instance.run()
        else:
            # If no units were created, just mark the course as completed directly
            mark_course_as_completed_task(course.id)

    except Exception as e:
        print(f"!!! ERROR in generate_course_units_task for course {course_id}: {e}")
        Course.objects.filter(id=course_id).update(
            status=Course.GenerationStatus.FAILED
        )


def generate_unit_lessons_task(course_id: str, unit_id: str):
    """
    Task to generate lessons for a single unit.
    This task is executed as part of a chain.
    """
    try:
        course = Course.objects.get(id=course_id)
        unit = Unit.objects.get(id=unit_id)
        profile = Profile.objects.get(user=course.owner)

        print(f"Starting lesson generation for unit: {unit.title} ({unit_id})")
        lessons_data = ai_provider.generate_lessons_for_unit(course, profile, unit)

        if not lessons_data:
            raise ValueError(f"AI provider returned no lessons for unit {unit_id}.")

        print(
            f"AI returned {len(lessons_data)} lessons for unit '{unit.title}'. Creating them in DB..."
        )
        for i, lesson_data in enumerate(lessons_data):
            # Truncate data defensively before saving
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

    except Exception as e:
        print(f"!!! ERROR in generate_unit_lessons_task for unit {unit_id}: {e}")
        # Mark the entire course as failed if one unit's lesson generation fails
        Course.objects.filter(id=course_id).update(
            status=Course.GenerationStatus.FAILED
        )
        # Re-raise the exception to stop the chain from continuing
        raise e


def generate_lesson_content_task(lesson_id: str):
    """
    Task to generate the actual content (components) for a single lesson.
    This is triggered on-demand from the frontend.
    """
    try:
        lesson = Lesson.objects.select_related("unit__course__owner").get(id=lesson_id)

        # Set status to GENERATING
        lesson.content_status = Lesson.ContentStatus.GENERATING
        lesson.save()

        unit = lesson.unit
        course = unit.course
        profile = Profile.objects.get(user=course.owner)

        print(f"Starting content generation for lesson: {lesson.title} ({lesson_id})")
        
        # Step 1: Generate the plan (skeleton)
        print(">>> Step 1: Generating Lesson Plan...")
        lesson_plan = ai_provider.generate_lesson_plan(course, profile, unit, lesson)
        
        if not lesson_plan:
             raise ValueError(f"AI provider returned no lesson plan for lesson {lesson_id}.")
             
        print(f"AI returned plan with {len(lesson_plan)} components. Starting component generation...")
        
        # Initialize content structure
        lesson.content = {"components": []}
        lesson.save()
        
        # Step 2: Generate content for each component
        for i, component_plan in enumerate(lesson_plan):
            print(f">>> Step 2.{i+1}: Generating component '{component_plan.get('type')}'...")
            
            try:
                component_content = ai_provider.generate_component_content(
                    course, profile, unit, lesson, component_plan
                )
                
                if component_content:
                    # Append to existing components
                    current_components = lesson.content.get("components", [])
                    current_components.append(component_content)
                    lesson.content = {"components": current_components}
                    lesson.save() # Save incrementally
                else:
                    print(f"Warning: Failed to generate content for component {i+1}")
                    
            except Exception as comp_error:
                print(f"Error generating component {i+1}: {comp_error}")
                # Continue to next component even if one fails? 
                # For now, let's continue to try to get as much as possible.

        lesson.content_status = Lesson.ContentStatus.COMPLETED
        lesson.save()
        print(f"Lesson {lesson_id} content generation COMPLETED.")

    except Exception as e:
        print(f"!!! ERROR in generate_lesson_content_task for lesson {lesson_id}: {e}")
        # Set to FAILED on error
        Lesson.objects.filter(id=lesson_id).update(
            content_status=Lesson.ContentStatus.FAILED
        )


def mark_course_as_completed_task(course_id: str):
    """
    Sets the course status to 'completed'.
    This is the final task in the structure generation chain.
    """
    try:
        course = Course.objects.get(id=course_id)
        # Only mark as completed if it hasn't failed along the way
        if course.status != Course.GenerationStatus.FAILED:
            course.status = Course.GenerationStatus.COMPLETED
            course.save()
            print(f"Course {course_id} successfully marked as COMPLETED.")
    except Course.DoesNotExist:
        print(f"!!! ERROR: Could not find course {course_id} to mark as completed.")
