"""
API views for AI integration features.

Provides endpoints for interactive tools and contextual chat.
"""

from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from ai_integration.tools import ToolRegistry
from ai_integration.chat_service import ChatService
import logging

logger = logging.getLogger(__name__)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def execute_tool(request):
    """
    Queue a tool execution task (async).
    
    Request body:
        - tool_name: Name of the tool to execute
        - selected_text: Text selected by the user
        - lesson_context_id: (Optional) Lesson ID for context
        
    Returns:
        - task_id: Unique identifier to track the task
        - status: 'queued'
    """
    from .async_tasks import queue_tool_execution
    
    tool_name = request.data.get('tool_name')
    selected_text = request.data.get('selected_text')
    lesson_context_id = request.data.get('lesson_context_id')
    
    if not tool_name or not selected_text:
        return Response(
            {'error': 'tool_name and selected_text are required'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        # Queue the task
        task_id = queue_tool_execution(
            tool_name=tool_name,
            selected_text=selected_text,
            lesson_context_id=lesson_context_id,
            user_id=request.user.id
        )
        
        return Response({
            'task_id': task_id,
            'status': 'queued',
            'message': 'Tool execution queued successfully'
        }, status=status.HTTP_202_ACCEPTED)
        
    except Exception as e:
        print(f"Error queueing tool execution: {str(e)}")
        import traceback
        traceback.print_exc()
        return Response(
            {'error': 'Failed to queue tool execution'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def tool_task_status(request, task_id):
    """
    Get the status of a tool execution task.
    
    Returns:
        - status: 'queued', 'processing', 'completed', or 'failed'
        - progress: 0-100
        - result: (if completed) The tool execution result
        - error: (if failed) Error message
    """
    from .async_tasks import TaskStatus
    
    try:
        task = TaskStatus.objects.get(task_id=task_id)
        response_data = {
            'status': task.status,
            'progress': task.progress,
        }
        
        if task.status == 'completed' and task.result:
            response_data['result'] = task.result
        elif task.status == 'failed' and task.error:
            response_data['error'] = task.error
            
        return Response(response_data, status=status.HTTP_200_OK)
    except TaskStatus.DoesNotExist:
        return Response(
            {'error': 'Task not found'},
            status=status.HTTP_404_NOT_FOUND
        )



@api_view(['GET'])
@permission_classes([IsAuthenticated])
def list_tools(request):
    """
    List all available AI tools.
    
    GET /api/v1/tools/list/
    
    Response:
    {
        "tools": [
            {"name": "summarize", "description": "..."},
            {"name": "simplify", "description": "..."}
        ]
    }
    """
    tools = ToolRegistry.list_tools()
    return Response({'tools': tools}, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def send_chat_message(request):
    """
    Queue a chat message task (async).
    
    Request body:
        - message: User's message
        - lesson_id: (Optional) Current lesson ID
        - explicit_context: (Optional) List of user-selected context strings
        - history: (Optional) List of previous messages
        
    Returns:
        - task_id: Unique identifier to track the task
        - status: 'queued'
    """
    from .async_tasks import queue_chat_message
    
    message = request.data.get('message')
    lesson_id = request.data.get('lesson_id')
    explicit_context = request.data.get('explicit_context', [])
    history = request.data.get('history', [])
    
    if not message:
        return Response(
            {'error': 'message is required'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        # Queue the task
        task_id = queue_chat_message(
            message=message,
            lesson_id=lesson_id,
            explicit_context=explicit_context,
            history=history,
            user_id=request.user.id
        )
        
        return Response({
            'task_id': task_id,
            'status': 'queued',
            'message': 'Chat message queued successfully'
        }, status=status.HTTP_202_ACCEPTED)
        
    except Exception as e:
        print(f"Error queueing chat message: {str(e)}")
        import traceback
        traceback.print_exc()
        return Response(
            {'error': 'Failed to queue chat message'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def chat_task_status(request, task_id):
    """
    Get the status of a chat message task.
    
    Returns:
        - status: 'queued', 'processing', 'completed', or 'failed'
        - progress: 0-100
        - result: (if completed) The chat response
        - error: (if failed) Error message
    """
    from django.core.cache import cache
    
    task_data = cache.get(f'chat_task_{task_id}')
    
    if not task_data:
        return Response(
            {'error': 'Task not found or expired'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    return Response(task_data, status=status.HTTP_200_OK)
