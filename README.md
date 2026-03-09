LearnWithAI is an AI-powered learning platform that integrates a Django backend, a modern frontend, and a local AI model using LM Studio to enhance interactive learning.

*** Project Overview

LearnWithAI allows users to:

-->Access interactive lessons

-->Interact with an AI learning assistant

--> Generate AI-powered explanations

*** Track learning progress

The system consists of:

Backend: Django + Django Q

Frontend: React / Vite

Database: PostgreSQL

AI Engine: LM Studio with qwen3 1.7b

*** Quick Start

Follow these steps to run the project locally.

1. Start the AI Server (LM Studio)

Open LM Studio

Download and select the model:

qwen3 1.7b

Go to the Server tab

Click Start Server

 2. Database Setup

Create a PostgreSQL database named:

learnwithai

You can create it using:

pgAdmin

PostgreSQL CLI

Any database manager

⚠️ Important

Open the file:

learnwithai_backend/learnwithai/settings.py

Update the DATABASES configuration with your local PostgreSQL credentials.

Example:

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': 'learnwithai',
        'USER': 'your_username',
        'PASSWORD': 'your_password',
        'HOST': 'localhost',
        'PORT': '5432',
    }
}
 3. Backend Setup

Open a terminal inside:

learnwithai_backend
Install dependencies
pip install -r requirements.txt
Run database migrations
python manage.py migrate
Seed demo data
python manage.py seed_data

This will create demo content including:

Username	Password
testuser	password123

And two example lessons.

 4. Frontend Setup

Open a new terminal and navigate to:

learnwithai-frontend

Install dependencies:

npm install
 5. Running the System

You must run 3 terminals simultaneously.

 Terminal 1 — Backend API

Inside:

learnwithai_backend

Run:

python manage.py runserver
 Terminal 2 — AI Worker

Inside:

learnwithai_backend

Run:

python manage.py qcluster
 Terminal 3 — Frontend

Inside:

learnwithai-frontend

Run:

npm run dev
🔗 Access the Application

Open your browser:

http://localhost:5173
***Demo Credentials
Field	Value
Username	testuser
Password	password123

***Technologies Used

Python

Django

Django Q

PostgreSQL

React

Vite

LM Studio
