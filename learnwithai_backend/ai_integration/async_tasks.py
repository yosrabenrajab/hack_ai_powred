"""
Asynchronous task functions for AI tools and chat using Django-Q.
"""
from django_q.tasks import async_task
from .models import TaskStatus
from .tools import ToolRegistry
from .chat_service import ChatService
from courses.models import Lesson


def execute_tool_task(task_id: str, tool_name: str, selected_text: str, lesson_context_id: str = None, user_id: int = None):
    """Execute an AI tool asynchronously."""
    try:
        TaskStatus.objects.update_or_create(
            task_id=task_id,
            defaults={'status': 'processing', 'progress': 10}
        )
        
        tool = ToolRegistry.get(tool_name)
        if not tool:
            TaskStatus.objects.update_or_create(
                task_id=task_id,
                defaults={'status': 'failed', 'error': f'Tool {tool_name} not found'}
            )
            return
        
        lesson = None
        if lesson_context_id:
            try:
                lesson = Lesson.objects.get(id=lesson_context_id)
            except Lesson.DoesNotExist:
                pass
        
        TaskStatus.objects.filter(task_id=task_id).update(status='processing', progress=30)
        
        result = tool.execute(selected_text, lesson)
        
        TaskStatus.objects.filter(task_id=task_id).update(status='processing', progress=90)
        
        TaskStatus.objects.update_or_create(
            task_id=task_id,
            defaults={
                'status': 'completed',
                'progress': 100,
                'result': {
                    'content': result['content'],
                    'tool_name': tool_name,
                    'tokens_used': result.get('tokens_used', 0),
                    'success': True
                }
            }
        )
        
    except Exception as e:
        print(f"Error in execute_tool_task: {str(e)}")
        import traceback
        traceback.print_exc()
        
        TaskStatus.objects.update_or_create(
            task_id=task_id,
            defaults={'status': 'failed', 'error': str(e)}
        )


def send_chat_message_task(task_id: str, message: str, lesson_id: str = None, 
                           explicit_context: list = None, history: list = None, user_id: int = None):
    """Send a chat message asynchronously."""
    try:
        TaskStatus.objects.update_or_create(
            task_id=task_id,
            defaults={'status': 'processing', 'progress': 10}
        )
        
        # We don't need to fetch lesson here as ChatService does it with select_related
        
        TaskStatus.objects.filter(task_id=task_id).update(status='processing', progress=30)
        
        user = None
        if user_id:
            from django.contrib.auth import get_user_model
            User = get_user_model()
            try:
                user = User.objects.get(id=user_id)
            except User.DoesNotExist:
                pass
        
        if not user:
            raise ValueError(f"User with id {user_id} not found")

        chat_service = ChatService()
        result = chat_service.send_message(
            user=user,
            message=message,
            lesson_id=lesson_id,
            explicit_context=explicit_context or [],
            history=history or []
        )
        
        TaskStatus.objects.filter(task_id=task_id).update(status='processing', progress=90)
        
        TaskStatus.objects.update_or_create(
            task_id=task_id,
            defaults={
                'status': 'completed',
                'progress': 100,
                'result': {
                    'response': result['response'],
                    'tokens_used': result.get('tokens_used', 0),
                    'context_chunks_used': result.get('context_chunks_used', 0),
                    'success': True
                }
            }
        )

        # Update Conversation storage (Single Active Conversation)
        if user:
            from .models import Conversation
            
            # Construct the new message pair
            new_messages = [
                {"role": "user", "content": message},
                {"role": "assistant", "content": result['response']}
            ]
            
            # Get existing history or start new
            # Note: The task received 'history' as an argument, which comes from the frontend.
            # However, to strictly enforce "single active conversation" stored in backend,
            # we should probably append to what we have, or if we trust the frontend to send the full history,
            # we just save that + new response.
            # The requirement says: "conversation précédemment enregistrée est automatiquement supprimée, puis remplacée par la conversation la plus récente."
            # This implies we just overwrite with the new state.
            
            updated_history = (history or []) + new_messages
            
            # Delete old conversation and create new one (or just update)
            # Using update_or_create to handle "replace" logic efficiently
            Conversation.objects.update_or_create(
                user=user,
                defaults={'messages': updated_history}
            )

        
    except Exception as e:
        print(f"Error in send_chat_message_task: {str(e)}")
        import traceback
        traceback.print_exc()
        
        TaskStatus.objects.update_or_create(
            task_id=task_id,
            defaults={'status': 'failed', 'error': str(e)}
        )


def queue_tool_execution(tool_name: str, selected_text: str, lesson_context_id: str = None, user_id: int = None) -> str:
    """Queue a tool execution task."""
    import uuid
    task_id = str(uuid.uuid4())
    
    TaskStatus.objects.create(task_id=task_id, status='queued', progress=0)
    
    async_task(
        execute_tool_task,
        task_id,
        tool_name,
        selected_text,
        lesson_context_id,
        user_id,
        task_name=f'tool_execution_{tool_name}'
    )
    
    return task_id


def queue_chat_message(message: str, lesson_id: str = None, explicit_context: list = None, 
                      history: list = None, user_id: int = None) -> str:
    """Queue a chat message task."""
    import uuid
    task_id = str(uuid.uuid4())
    
    TaskStatus.objects.create(task_id=task_id, status='queued', progress=0)
    
    async_task(
        send_chat_message_task,
        task_id,
        message,
        lesson_id,
        explicit_context,
        history,
        user_id,
        task_name='chat_message'
    )
    
    return task_id
