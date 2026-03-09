import axios from 'axios';
import type { AuthResponse } from '@/types/auth';

const apiClient = axios.create({
    baseURL: 'http://192.168.1.15:8000/api/v1/',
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

    // Health / ping endpoint (safe check)
    HEALTH: 'health/',
};

export type ConnectionCheckResult = {
    ok: boolean;
    status?: number;
    url?: string;
    method?: string;
    message?: string;
    data?: any;
};

/**
 * Try to verify backend availability without performing DB modifications.
 * It prefers OPTIONS (safe) then HEAD, then GET if needed.
 * testPath can be a path like 'token/' or full path; default checks base + HEALTH.
 */
export async function checkBackendConnection(
    testPath?: string | string[],
    methods: Array<'OPTIONS' | 'HEAD' | 'GET'> = ['OPTIONS', 'HEAD', 'GET'],
    timeout = 3000
): Promise<ConnectionCheckResult> {
    const paths = Array.isArray(testPath) ? testPath : [testPath ?? API_ENDPOINTS.HEALTH];
    const base = apiClient.defaults.baseURL ?? '';

    for (const p of paths) {
        try {
            const url = new URL(p, base).toString();
            for (const method of methods) {
                try {
                    const resp = await axios.request({
                        url,
                        method,
                        timeout,
                        validateStatus: () => true, // evaluate status manually
                    });

                    if (resp.status >= 200 && resp.status < 400) {
                        return {
                            ok: true,
                            status: resp.status,
                            url,
                            method,
                            data: resp.data,
                        };
                    } else {
                        return {
                            ok: false,
                            status: resp.status,
                            url,
                            method,
                            message: `Server responded with status ${resp.status}`,
                            data: resp.data,
                        };
                    }
                } catch (err) {
                    // network error for this method, try next method
                    continue;
                }
            }
        } catch {
            // malformed URL or other error, try next path
            continue;
        }
    }
    return { ok: false, message: 'No reachable endpoint found (checked safe methods).' };
}

/** Check if current api baseURL hostname equals a given IP (e.g. 192.168.1.15) */
export function isUsingLocalIP(ip: string): boolean {
    try {
        const base = apiClient.defaults.baseURL ?? '';
        const u = new URL(base);
        return u.hostname === ip;
    } catch {
        return false;
    }
}

export default apiClient;