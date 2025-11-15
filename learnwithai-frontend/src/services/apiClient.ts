import axios from 'axios';
import type { AuthResponse } from '@/types/auth';

const apiClient = axios.create({
    baseURL: 'http://127.0.0.1:8000/api/v1/',
    headers: { 'Content-Type': 'application/json' },
});

// Request interceptor (يبقى كما هو)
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

// <<<--- Response interceptor for token refresh --->>>
let isRefreshing = false;
let failedQueue: { resolve: (value: unknown) => void; reject: (reason?: any) => void; }[] = [];

const processQueue = (error: any, token: string | null = null) => {
    failedQueue.forEach(prom => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token);
        }
    });
    failedQueue = [];
};

apiClient.interceptors.response.use(
    response => response,
    async (error) => {
        const originalRequest = error.config;
        if (error.response?.status === 401 && !originalRequest._retry) {
            if (isRefreshing) {
                return new Promise(function(resolve, reject) {
                    failedQueue.push({ resolve, reject });
                }).then(token => {
                    originalRequest.headers['Authorization'] = 'Bearer ' + token;
                    return apiClient(originalRequest);
                }).catch(err => {
                    return Promise.reject(err);
                });
            }

            originalRequest._retry = true;
            isRefreshing = true;

            const storedTokens = localStorage.getItem('userTokens');
            if (!storedTokens) return Promise.reject(error);

            const tokens: AuthResponse = JSON.parse(storedTokens);
            const refreshToken = tokens.refresh;

            try {
                const rs = await axios.post(`${apiClient.defaults.baseURL}token/refresh/`, {
                    refresh: refreshToken,
                });
                const { access } = rs.data;
                const newTokens = { ...tokens, access };
                localStorage.setItem('userTokens', JSON.stringify(newTokens));
                apiClient.defaults.headers.common['Authorization'] = `Bearer ${access}`;
                originalRequest.headers['Authorization'] = `Bearer ${access}`;
                processQueue(null, access);
                return apiClient(originalRequest);
            } catch (_error) {
                processQueue(_error, null);
                // Here we should probably log the user out
                localStorage.removeItem('userTokens');
                window.location.href = '/login';
                return Promise.reject(_error);
            } finally {
                isRefreshing = false;
            }
        }
        return Promise.reject(error);
    }
);

export default apiClient;