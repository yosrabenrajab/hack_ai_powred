export interface ExperienceLevel {
    id: string; // Use a unique string for React keys, e.g., uuid
    domain: string;
    level: 'Beginner' | 'Intermediate' | 'Expert';
}

export interface Profile {
    username: string;
    email?: string;  // Added optional email field
    bio: string;
    avatar: string | null;
    cover_image: string | null;
    experience_levels: ExperienceLevel[];
    learning_preferences: string[]; // Array of strings (tags)
    updated_at: string;
}

// This type will be used for sending update data.
// It allows File objects for image uploads.
export interface ProfileUpdateData {
    bio?: string;
    avatar?: File | null | ''; // File for new upload, null for no change, '' for deletion
    cover_image?: File | null | '';
    experience_levels?: Omit<ExperienceLevel, 'id'>[];
    learning_preferences?: string[];
}