import axios from 'axios';
import type { AuthResponse } from '@/types/auth';

const apiClient = axios.create({
    baseURL: 'http://127.0.0.1:8000/api/v1/',
    headers: { 'Content-Type': 'application/json' },
});

// Add a flag to track if we're already trying to refresh the token
let isRefreshing = false;
// Queue to hold failed requests while we refresh the token
let failedQueue: Array<{
    resolve: (token: string) => void;
    reject: (error: any) => void;
}> = [];

// Process the queue of failed requests
const processQueue = (error: any, token: string | null = null) => {
    failedQueue.forEach(prom => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token!);
        }
    });
    failedQueue = [];
};

// Request interceptor
apiClient.interceptors.request.use(
    (config) => {
        const storedTokens = localStorage.getItem('userTokens');
        if (storedTokens) {
            const tokens: AuthResponse = JSON.parse(storedTokens);
            if (tokens?.access) {
                config.headers.Authorization = `Bearer ${tokens.access}`;
            }
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor
apiClient.interceptors.response.use(
    response => response,
    async (error) => {
        const originalRequest = error.config;

        // Only handle 401 errors and not retry the same request multiple times
        if (error.response?.status === 401 && !originalRequest._retry) {
            if (isRefreshing) {
                // If we're already refreshing the token, queue the request
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                })
                    .then((token) => {
                        originalRequest.headers.Authorization = `Bearer ${token}`;
                        return apiClient(originalRequest);
                    })
                    .catch(err => {
                        return Promise.reject(err);
                    });
            }

            originalRequest._retry = true;
            isRefreshing = true;

            const storedTokens = localStorage.getItem('userTokens');
            if (!storedTokens) {
                // No tokens available, redirect to login
                window.location.href = '/login';
                return Promise.reject(error);
            }

            const tokens: AuthResponse = JSON.parse(storedTokens);
            const refreshToken = tokens.refresh;

            if (!refreshToken) {
                // No refresh token available, redirect to login
                window.location.href = '/login';
                return Promise.reject(error);
            }

            try {
                // Try to refresh the token
                const response = await axios.post(
                    `${apiClient.defaults.baseURL}token/refresh/`,
                    { refresh: refreshToken }
                );

                const { access } = response.data;
                const newTokens = { ...tokens, access };

                // Update stored tokens
                localStorage.setItem('userTokens', JSON.stringify(newTokens));

                // Update the default authorization header
                apiClient.defaults.headers.common['Authorization'] = `Bearer ${access}`;
                originalRequest.headers.Authorization = `Bearer ${access}`;

                // Process any queued requests
                processQueue(null, access);

                // Retry the original request
                return apiClient(originalRequest);
            } catch (refreshError) {
                // If refresh fails, clear tokens and redirect to login
                localStorage.removeItem('userTokens');
                window.location.href = '/login';
                processQueue(refreshError, '');
                return Promise.reject(refreshError);
            } finally {
                isRefreshing = false;
            }
        }

        // For other errors, just reject
        return Promise.reject(error);
    }
);

// API Endpoints
export const API_ENDPOINTS = {
    // Auth
    TOKEN_OBTAIN: 'token/',
    TOKEN_REFRESH: 'token/refresh/',

    // Users
    USERS: 'users/',
    REGISTER: 'users/register/',

    // Profiles
    PROFILES: 'profiles/',

    // Assets
    ASSETS: 'assets/',

    // Courses
    COURSES: 'courses/',
    LESSONS: 'courses/lessons/',

    // AI Integration
    TOOLS_EXECUTE: 'ai/tools/execute/',
    TOOLS_LIST: 'ai/tools/list/',
    CHAT_SEND: 'ai/chat/send/',

    // Reviews
    REVIEWS: 'reviews/',
};

export default apiClient;