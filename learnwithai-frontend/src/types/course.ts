import type { LessonComponent } from "./lessonComponents";

export type ContentStatus = 'empty' | 'generating' | 'completed' | 'failed';

export interface Lesson {
  id: string;
  title: string;
  description: string;
  lesson_type: 'lesson' | 'quiz';
  order: number;
  content: { components?: LessonComponent[] }; // Flexible content as a JSON object
  content_status: ContentStatus;
}

export interface Unit {
  id: string;
  title: string;
  description: string;
  order: number;
  lessons: Lesson[];
}

// Lesson and Unit interfaces remain the same

export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert' | '';

export interface LearnerContext {
  current_state?: string;
  desired_state?: string;
}

export interface Restrictions {
  banned_tech?: string[];
  excluded_topics?: string[];
  banned_styles?: string[];
}

export type GenerationStatus = 'pending' | 'generating_units' | 'generating_lessons' | 'completed' | 'failed';

export interface Course {
  id: string;
  title: string;
  description: string;
  target_audience: string;
  learner_context: LearnerContext;
  restrictions: Restrictions;
  difficulty: DifficultyLevel;
  user_notes: string;
  language: string;
  status: GenerationStatus;
  objectives: string[];
  owner_username: string;
  assets: string[];
  units: Unit[];
  created_at: string;
  updated_at: string;
}

// Omit read-only fields for the payload and make everything optional except title
export type CreateCoursePayload = Pick<Course, 'title'> & Partial<Omit<Course, 'id' | 'owner_username' | 'units' | 'created_at' | 'updated_at'>>;
