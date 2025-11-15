import apiClient from './apiClient';
import type { Profile, ProfileUpdateData } from '@/types/profile';

const API_ENDPOINT = '/profiles/profile/';

/**
 * Fetches the profile for the currently logged-in user.
 */
const getProfile = (): Promise<{ data: Profile }> => {
    return apiClient.get(API_ENDPOINT);
};

/**
 * Updates the user's profile.
 * Sends data as multipart/form-data to handle potential image uploads.
 * @param data The profile data to update.
 */
const updateProfile = (data: ProfileUpdateData): Promise<{ data: Profile }> => {
    const formData = new FormData();

    // Append fields that are explicitly provided
    if (data.bio !== undefined) formData.append('bio', data.bio);
    
    // Handle image fields: File for upload, empty string for deletion
    if (data.avatar instanceof File || data.avatar === '') {
        formData.append('avatar', data.avatar);
    }
    if (data.cover_image instanceof File || data.cover_image === '') {
        formData.append('cover_image', data.cover_image);
    }

    // JSON fields need to be stringified
    if (data.experience_levels) {
        formData.append('experience_levels', JSON.stringify(data.experience_levels));
    }
    if (data.learning_preferences) {
        formData.append('learning_preferences', JSON.stringify(data.learning_preferences));
    }

    // Use PUT for a full update, and set the correct Content-Type
    return apiClient.put(API_ENDPOINT, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
};

const ProfileService = {
    getProfile,
    updateProfile,
};

export default ProfileService;