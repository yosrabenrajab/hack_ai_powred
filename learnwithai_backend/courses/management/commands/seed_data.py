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
            user_notes='This course is designed for absolute beginners to learn Python programming.',
            status='completed'
        )
        course.assets.add(asset1, asset2)

        # Unit 1: Python Basics
        unit1 = Unit.objects.create(course=course, title='Module 1: Python Basics', order=1)
        Lesson.objects.create(
            unit=unit1, 
            title='Introduction to Python', 
            order=1,
            content={
                'components': [
                    {'type': 'heading', 'level': 1, 'text': 'Welcome to Python'},
                    {'type': 'text', 'text': 'Python is a high-level, interpreted programming language known for its readability and versatility.'},
                    {'type': 'image', 'url': 'https://upload.wikimedia.org/wikipedia/commons/c/c3/Python-logo-notext.svg', 'caption': 'The Python Logo'},
                    {'type': 'alert', 'variant': 'info', 'text': 'Python was named after Monty Python, not the snake!'},
                ]
            },
            content_status='completed'
        )
        Lesson.objects.create(
            unit=unit1, 
            title='Variables and Data Types', 
            order=2,
            content={
                'components': [
                    {'type': 'heading', 'level': 2, 'text': 'Variables'},
                    {'type': 'text', 'text': 'Variables are containers for storing data values.'},
                    {'type': 'code', 'language': 'python', 'code': 'x = 5\ny = "Hello"\nprint(x, y)'},
                    {'type': 'list', 'ordered': False, 'items': ['Integers', 'Floats', 'Strings', 'Booleans']},
                ]
            },
            content_status='completed'
        )

        # Unit 2: Component Showcase
        unit2 = Unit.objects.create(course=course, title='Module 2: Component Showcase', order=2)
        
        # Create a lesson showcasing ALL component types
        showcase_components = [
            {'type': 'heading', 'level': 1, 'text': 'Component Showcase'},
            {'type': 'text', 'text': 'This lesson demonstrates all available component types in the system.'},
            {'type': 'divider'},
            
            # Text & Typography
            {'type': 'heading', 'level': 2, 'text': 'Typography'},
            {'type': 'text', 'text': 'This is a standard text block with **bold** and *italic* markdown support.'},
            {'type': 'quote', 'text': 'The only way to do great work is to love what you do.', 'author': 'Steve Jobs'},
            {'type': 'alert', 'variant': 'info', 'text': 'This is an info alert.'},
            {'type': 'alert', 'variant': 'warning', 'text': 'This is a warning alert.'},
            {'type': 'alert', 'variant': 'error', 'text': 'This is an error alert.'},
            {'type': 'alert', 'variant': 'success', 'text': 'This is a success alert.'},
            
            # Lists & Tables
            {'type': 'heading', 'level': 2, 'text': 'Lists & Tables'},
            {'type': 'list', 'ordered': False, 'items': ['Apple', 'Banana', 'Cherry']},
            {'type': 'list', 'ordered': True, 'items': ['First step', 'Second step', 'Third step']},
            {'type': 'table', 'headers': ['Name', 'Role', 'Location'], 'rows': [['Alice', 'Dev', 'NY'], ['Bob', 'Designer', 'LA'], ['Charlie', 'Manager', 'London']]},
            
            # Media
            {'type': 'heading', 'level': 2, 'text': 'Media'},
            {'type': 'image', 'url': 'https://images.unsplash.com/photo-1587620962725-abab7fe55159?w=800&q=80', 'caption': 'Coding setup'},
            {'type': 'video', 'url': 'https://www.youtube.com/watch?v=_uQrJ0TkZlc'},
            {'type': 'audio', 'url': 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'},
            {'type': 'embed', 'provider': 'maps', 'url': 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3151.835434509374!2d144.9537353153169!3d-37.817323442021134!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x6ad65d4c2b349649%3A0xb6899234e561db11!2sEnvato!5e0!3m2!1sen!2sus!4v1571407112181!5m2!1sen!2sus'},
            
            # Code
            {'type': 'heading', 'level': 2, 'text': 'Code'},
            {'type': 'code', 'language': 'python', 'code': 'def hello_world():\n    print("Hello, World!")'},
            
            # Interactive
            {'type': 'heading', 'level': 2, 'text': 'Interactive Elements'},
            {'type': 'question_mcq', 'prompt': 'What is the capital of France?', 'options': ['London', 'Berlin', 'Paris', 'Madrid'], 'correct_index': 2},
            {'type': 'question_truefalse', 'prompt': 'Python is a compiled language.', 'correct': False},
            {'type': 'question_open', 'prompt': 'Explain the concept of recursion.', 'expected_keywords': ['function', 'calls itself', 'base case']},
            {'type': 'input_text', 'placeholder': 'Type your name...'},
            {'type': 'input_number', 'min': 1, 'max': 10},
            {'type': 'input_code', 'language': 'python'},
            
            # Educational
            {'type': 'heading', 'level': 2, 'text': 'Educational Tools'},
            {'type': 'exercise', 'prompt': 'Write a function that calculates the factorial of a number.'},
            {'type': 'example', 'text': 'For example, the factorial of 5 is 5 * 4 * 3 * 2 * 1 = 120.'},
            {'type': 'stepper', 'steps': [{'title': 'Step 1', 'text': 'Initialize the variable.'}, {'title': 'Step 2', 'text': 'Loop through the range.'}, {'title': 'Step 3', 'text': 'Multiply and accumulate.'}]},
            {'type': 'link', 'url': 'https://python.org', 'text': 'Official Python Documentation'},
        ]

        Lesson.objects.create(
            unit=unit2, 
            title='All Components Demo', 
            order=1,
            content={'components': showcase_components},
            content_status='completed'
        )

        # 5. Create an Arabic Course for RTL Testing
        self.stdout.write('Creating a sample Arabic course...')
        
        arabic_course = Course.objects.create(
            owner=test_user,
            title='مقدمة في الذكاء الاصطناعي',
            description='دورة شاملة للمبتدئين لتعلم أساسيات الذكاء الاصطناعي.',
            objectives=['فهم أساسيات الذكاء الاصطناعي', 'التعرف على التعلم الآلي', 'تطبيقات الذكاء الاصطناعي'],
            target_audience='المبتدئين',
            difficulty='beginner',
            status='completed',
            language='ar'
        )

        arabic_unit1 = Unit.objects.create(course=arabic_course, title='الوحدة الأولى: عرض المكونات', order=1)
        
        # Create a comprehensive Arabic lesson with ALL component types
        arabic_showcase_components = [
            {'type': 'heading', 'level': 1, 'text': 'عرض المكونات'},
            {'type': 'text', 'text': 'هذا الدرس يوضح جميع أنواع المكونات المتاحة في النظام.'},
            {'type': 'divider'},
            
            # النصوص والطباعة
            {'type': 'heading', 'level': 2, 'text': 'النصوص والطباعة'},
            {'type': 'text', 'text': 'هذا نص قياسي مع دعم **الخط العريض** و*المائل* في Markdown.'},
            {'type': 'quote', 'text': 'الطريقة الوحيدة للقيام بعمل عظيم هي أن تحب ما تفعله.', 'author': 'ستيف جوبز'},
            {'type': 'alert', 'variant': 'info', 'text': 'هذا تنبيه معلوماتي.'},
            {'type': 'alert', 'variant': 'warning', 'text': 'هذا تنبيه تحذيري.'},
            {'type': 'alert', 'variant': 'error', 'text': 'هذا تنبيه خطأ.'},
            {'type': 'alert', 'variant': 'success', 'text': 'هذا تنبيه نجاح.'},
            
            # القوائم والجداول
            {'type': 'heading', 'level': 2, 'text': 'القوائم والجداول'},
            {'type': 'list', 'ordered': False, 'items': ['تفاح', 'موز', 'كرز']},
            {'type': 'list', 'ordered': True, 'items': ['الخطوة الأولى', 'الخطوة الثانية', 'الخطوة الثالثة']},
            {'type': 'table', 'headers': ['الاسم', 'الدور', 'الموقع'], 'rows': [['أحمد', 'مطور', 'القاهرة'], ['فاطمة', 'مصممة', 'دبي'], ['محمد', 'مدير', 'الرياض']]},
            
            # الوسائط
            {'type': 'heading', 'level': 2, 'text': 'الوسائط'},
            {'type': 'image', 'url': 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80', 'caption': 'التكنولوجيا'},
            {'type': 'video', 'url': 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'},
            {'type': 'audio', 'url': 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3'},
            {'type': 'embed', 'provider': 'maps', 'url': 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3623.336576551618!2d46.67385831500184!3d24.77444828405598!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3e2ee5f36e63c7c1%3A0xc2473abc0e9332bd!2sRiyadh%2C%20Saudi%20Arabia!5e0!3m2!1sen!2s!4v1234567890123!5m2!1sen!2s'},
            
            # البرمجة
            {'type': 'heading', 'level': 2, 'text': 'البرمجة'},
            {'type': 'code', 'language': 'python', 'code': 'def مرحبا_بالعالم():\n    print("مرحباً بالعالم!")'},
            
            # العناصر التفاعلية
            {'type': 'heading', 'level': 2, 'text': 'العناصر التفاعلية'},
            {'type': 'question_mcq', 'prompt': 'ما هي عاصمة المملكة العربية السعودية؟', 'options': ['جدة', 'الدمام', 'الرياض', 'مكة'], 'correct_index': 2},
            {'type': 'question_truefalse', 'prompt': 'البايثون لغة برمجة مترجمة.', 'correct': True},
            {'type': 'question_open', 'prompt': 'اشرح مفهوم الذكاء الاصطناعي.', 'expected_keywords': ['تعلم', 'آلي', 'بيانات']},
            {'type': 'input_text', 'placeholder': 'اكتب اسمك...'},
            {'type': 'input_number', 'min': 1, 'max': 10},
            {'type': 'input_code', 'language': 'python'},
            
            # الأدوات التعليمية
            {'type': 'heading', 'level': 2, 'text': 'الأدوات التعليمية'},
            {'type': 'exercise', 'prompt': 'اكتب دالة لحساب مضروب رقم.'},
            {'type': 'example', 'text': 'على سبيل المثال، مضروب 5 هو 5 × 4 × 3 × 2 × 1 = 120.'},
            {'type': 'stepper', 'steps': [{'title': 'الخطوة 1', 'text': 'تهيئة المتغير.'}, {'title': 'الخطوة 2', 'text': 'الدوران عبر النطاق.'}, {'title': 'الخطوة 3', 'text': 'الضرب والتجميع.'}]},
            {'type': 'link', 'url': 'https://python.org', 'text': 'التوثيق الرسمي لبايثون'},
        ]
        
        Lesson.objects.create(
            unit=arabic_unit1, 
            title='عرض جميع المكونات', 
            order=1,
            content={'components': arabic_showcase_components},
            content_status='completed'
        )
        
        self.stdout.write(self.style.SUCCESS('Database seeding completed successfully!'))