import apiClient from './apiClient';
import type { Course, CreateCoursePayload } from '../types/course';

class CourseService {
  private endpoint = '/courses/';

  // Fetches all courses for the logged-in user
  async getAllCourses(): Promise<Course[]> {
    const response = await apiClient.get<Course[]>(this.endpoint);
    return response.data;
  }

  // Creates a new course
  async createCourse(payload: CreateCoursePayload): Promise<Course> {
    const response = await apiClient.post<Course>(this.endpoint, payload);
    return response.data;
  }

  // Fetches a single course by ID
  async getCourseById(id: string): Promise<Course> {
    const response = await apiClient.get<Course>(`${this.endpoint}${id}/`);
    return response.data;
  }

  async updateCourse(id: string, payload: Course): Promise<Course> {
    const response = await apiClient.put<Course>(`${this.endpoint}${id}/`, payload);
    return response.data;
  }

  async deleteCourse(id: string): Promise<void> {
    await apiClient.delete(`${this.endpoint}${id}/`);
  }

  async generateLessonContent(lessonId: string): Promise<{ status: string }> {
    // Note: The endpoint path is constructed based on your URL configuration.
    // /api/v1/courses/ + lessons/ + <id>/ + generate_content/
    const response = await apiClient.post<{ status: string }>(`${this.endpoint}lessons/${lessonId}/generate_content/`);
    return response.data;
  }

  // Execute an AI tool on selected text (async with polling)
  async executeTool(payload: {
    tool_name: string;
    selected_text: string;
    lesson_context_id?: string;
  }): Promise<{
    content: string;
    tool_name: string;
    tokens_used: number;
    success: boolean;
  }> {
    // Start the task
    const startResponse = await apiClient.post('/ai/tools/execute/', payload);
    const taskId = startResponse.data.task_id;

    // Poll for completion
    return this.pollTaskStatus(`/ai/tools/execute/${taskId}/status/`);
  }

  // Send chat message (async with polling)
  async sendChatMessage(payload: {
    message: string;
    lesson_id?: string;
    explicit_context?: string[];
    history?: Array<{ role: string; content: string }>;
  }): Promise<{
    response: string;
    tokens_used: number;
    context_chunks_used: number;
    success: boolean;
  }> {
    // Start the task
    const startResponse = await apiClient.post('/ai/chat/send/', payload);
    const taskId = startResponse.data.task_id;

    // Poll for completion
    return this.pollTaskStatus(`/ai/chat/send/${taskId}/status/`);
  }

  // Poll task status until completion
  private async pollTaskStatus(statusUrl: string, maxAttempts = 180): Promise<any> {
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      try {
        const response = await apiClient.get(statusUrl);
        const data = response.data;

        if (data.status === 'completed') {
          console.log('[Poll] Task completed successfully');
          return data.result;
        }

        if (data.status === 'failed') {
          console.error('[Poll] Task failed:', data.error);
          throw new Error(data.error || 'Task failed');
        }

        // Wait 1 second before next poll
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (error: any) {
        // If it's a 404, the task might not exist yet, continue polling
        if (error.response?.status === 404 && attempt < 5) {
          console.log('[Poll] Task not found yet, waiting...');
          await new Promise(resolve => setTimeout(resolve, 1000));
          continue;
        }
        throw error;
      }
    }

    throw new Error('Task timeout - the AI is taking longer than expected. Please try again.');
  }


  // Update a lesson component (human-in-the-loop approval)
  async updateLessonComponent(
    lessonId: string,
    componentIndex: number,
    newContent: any
  ): Promise<void> {
    await apiClient.patch(`${this.endpoint}lessons/${lessonId}/update_component/`, {
      component_index: componentIndex,
      new_content: newContent,
    });
  }

}

export default new CourseService();