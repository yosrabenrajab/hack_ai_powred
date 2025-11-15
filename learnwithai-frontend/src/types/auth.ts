// For user registration
export interface RegistrationData {
    username: string;
    email: string;
    password: string;
    password2: string;
}

// For user login
export interface LoginData {
    username: string; // The backend JWT endpoint uses 'username' by default
    password: string;
}

// For the response from the login endpoint
export interface AuthResponse {
    access: string;
    refresh: string;
}