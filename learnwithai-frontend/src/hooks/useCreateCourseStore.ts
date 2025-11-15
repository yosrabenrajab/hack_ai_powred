import { create } from 'zustand';
import type { CreateCoursePayload } from '../types/course';

type CourseState = CreateCoursePayload;

interface CreateCourseStore {
  step: number;
  formData: CourseState;
  setFormData: (data: Partial<CourseState>) => void;
  nextStep: () => void;
  prevStep: () => void;
  reset: () => void;
}

const initialState: CourseState = {
  title: '',
  description: '',
  target_audience: '',
  learner_context: { current_state: '', desired_state: '' },
  restrictions: { banned_tech: [], excluded_topics: [], banned_styles: [] },
  difficulty: '',
  user_notes: '',
  objectives: [],
  assets: [],
};

export const useCreateCourseStore = create<CreateCourseStore>((set) => ({
  step: 1,
  formData: initialState,
  setFormData: (data) => set((state) => ({ formData: { ...state.formData, ...data } })),
  nextStep: () => set((state) => ({ step: state.step + 1 })),
  prevStep: () => set((state) => ({ step: state.step - 1 })),
  reset: () => set({ step: 1, formData: initialState }),
}));