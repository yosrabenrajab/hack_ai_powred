import { z } from 'zod';

export const step1Schema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters long.'),
  description: z.string().optional(),
});

export const step2Schema = z.object({
  target_audience: z.string().optional(),
  difficulty: z.enum(['', 'beginner', 'intermediate', 'advanced', 'expert']).optional(),
  learner_context: z.object({
    current_state: z.string().optional(),
    desired_state: z.string().optional(),
  }).optional(),
});

export const step3Schema = z.object({
    objectives: z.array(z.object({ value: z.string().min(1, "Objective cannot be empty.") })).optional(),
    assets: z.array(z.string()).optional(),
});

export const step4Schema = z.object({
    restrictions: z.object({
        banned_tech: z.array(z.string()).optional(),
        excluded_topics: z.array(z.string()).optional(),
        banned_styles: z.array(z.string()).optional(),
    }).optional(),
    user_notes: z.string().optional(),
});

// Combine all schemas
export const fullCourseSchema = step1Schema.merge(step2Schema).merge(step3Schema).merge(step4Schema);
