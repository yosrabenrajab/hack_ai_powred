import random
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.db import transaction
from courses.models import Course, Unit, Lesson
from assets.models import Asset

User = get_user_model()

class Command(BaseCommand):
    help = 'Seeds the database with initial data for development.'

    @transaction.atomic
    def handle(self, *args, **kwargs):
        self.stdout.write(self.style.SUCCESS('Starting database seeding...'))

        # 1. Clean up existing data to ensure a fresh start
        self.stdout.write('Cleaning up old data...')
        User.objects.filter(is_superuser=False).delete()
        Course.objects.all().delete()
        Asset.objects.all().delete()

        # 2. Create a test user
        self.stdout.write('Creating test user...')
        test_user = User.objects.create_user(
            username='testuser', 
            password='password123',
            email='test@example.com'
        )
        self.stdout.write(self.style.SUCCESS(f'User "testuser" created with password "password123"'))

        # 3. Create some assets for the user
        self.stdout.write('Creating sample assets...')
        asset1 = Asset.objects.create(owner=test_user, file="dummy/python_basics.pdf", name='python_basics.pdf', file_type='application/pdf', file_size=2048)
        asset2 = Asset.objects.create(owner=test_user, file="dummy/django_cheatsheet.md", name='django_cheatsheet.md', file_type='text/markdown', file_size=1024)
        asset3 = Asset.objects.create(owner=test_user, file="dummy/oop_concepts.pdf", name='oop_concepts.pdf', file_type='application/pdf', file_size=3072)
        
        # 4. Create a complete course structure
        self.stdout.write('Creating a sample Python course...')
        
        course = Course.objects.create(
            owner=test_user,
            title='Introduction to Python Programming',
            description='A comprehensive course for beginners to learn Python from scratch.',
            objectives=['Understand basic syntax', 'Learn about data types', 'Write simple scripts', 'Grasp control flow'],
            target_audience='Beginners',
            learner_context={'current_state': 'No prior programming knowledge', 'desired_state': 'Basic Python programming skills'},
            restrictions={'banned_tech': ['Java', 'C++'], 'excluded_topics': ['GUI programming'], 'banned_styles': ['procedural']},
            difficulty='beginner',
            user_notes='This course is designed for absolute beginners to learn Python programming.'
        )
        course.assets.add(asset1, asset2)

        # Unit 1: Python Basics
        unit1 = Unit.objects.create(course=course, title='Module 1: Python Basics', order=1)
        Lesson.objects.create(
            unit=unit1, 
            title='Introduction to Python', 
            order=1,
            content={'type': 'text', 'body': 'Welcome to the world of Python! It is a versatile language...'}
        )
        Lesson.objects.create(
            unit=unit1, 
            title='Variables and Data Types', 
            order=2,
            content={'type': 'text', 'body': 'In Python, variables are created when you assign a value to it...'}
        )
        Lesson.objects.create(
            unit=unit1, 
            title='Quiz: Basics Check', 
            lesson_type='quiz', 
            order=3,
            content={'questions': [{'q': 'What is a variable?', 'a': 'A placeholder for data.'}]}
        )

        # Unit 2: Control Flow
        unit2 = Unit.objects.create(course=course, title='Module 2: Control Flow', order=2)
        Lesson.objects.create(
            unit=unit2, 
            title='Conditional Statements (if/else)', 
            order=1,
            content={'type': 'text', 'body': 'If/else statements allow you to execute code based on conditions...'}
        )
        Lesson.objects.create(
            unit=unit2, 
            title='Loops (for/while)', 
            order=2,
            content={'type': 'text', 'body': 'Loops are used to iterate over a sequence of items...'}
        )
        
        self.stdout.write(self.style.SUCCESS('Database seeding completed successfully!'))