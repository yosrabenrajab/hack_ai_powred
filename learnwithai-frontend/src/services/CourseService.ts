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

}

export default new CourseService();