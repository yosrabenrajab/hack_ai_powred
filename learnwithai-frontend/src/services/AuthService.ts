import apiClient from './apiClient';
import type { RegistrationData, LoginData, AuthResponse } from '../types/auth';

const register = (data: RegistrationData) => {
    return apiClient.post('users/register/', data);
};

const login = (data: LoginData) => {
    return apiClient.post<AuthResponse>('token/', data);
};

// We will add logout later when we handle token storage.

const AuthService = {
    register,
    login,
};

export default AuthService;