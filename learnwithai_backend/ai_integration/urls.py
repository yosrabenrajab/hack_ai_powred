"""
URL configuration for AI integration endpoints.
"""

from django.urls import path
from . import views

urlpatterns = [
    # Tools
    path('tools/execute/', views.execute_tool, name='execute_tool'),
    path('tools/execute/<str:task_id>/status/', views.tool_task_status, name='tool_task_status'),
    path('tools/list/', views.list_tools, name='list_tools'),
    
    # Chat
    path('chat/send/', views.send_chat_message, name='send_chat_message'),
    path('chat/send/<str:task_id>/status/', views.chat_task_status, name='chat_task_status'),
]
