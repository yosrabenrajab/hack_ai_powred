import axios from 'axios';

// Define the base URL for the API. It's better to use environment variables for this.
const API_URL = 'http://127.0.0.1:8000/api/v1/';

// Define types for the data we expect to send and receive
// This leverages TypeScript for better code safety and clarity.
import type { RegistrationData, LoginData, AuthResponse } from '../types/auth';


const register = (data: RegistrationData) => {
    return axios.post(API_URL + 'users/register/', data);
};

const login = (data: LoginData) => {
    return axios.post<AuthResponse>(API_URL + 'token/', data);
};

// We will add logout later when we handle token storage.

const AuthService = {
    register,
    login,
};

export default AuthService;