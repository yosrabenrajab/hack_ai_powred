import { useState, useEffect } from 'react';
import ProfileService from '@/services/ProfileService';
import type { Profile } from '@/types/profile';

export const useProfile = () => {
    const [profile, setProfile] = useState<Profile | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await ProfileService.getProfile();
                setProfile(response.data);
            } catch (err) {
                console.error("Failed to fetch profile", err);
                setError("Could not load profile data.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchProfile();
    }, []);

    return { profile, isLoading, error };
};