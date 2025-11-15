import React, { createContext, useState, useContext, type ReactNode, useEffect } from 'react';
import AuthService from '../services/AuthService';
import type { LoginData, AuthResponse } from '../types/auth';

interface AuthContextType {
    user: AuthResponse | null;
    login: (data: LoginData) => Promise<void>;
    logout: () => void;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<AuthResponse | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Check for token in localStorage on initial load
        try {
            const storedTokens = localStorage.getItem('userTokens');
            if (storedTokens) {
                setUser(JSON.parse(storedTokens));
            }
        } catch (error) {
            console.error("Failed to parse tokens from localStorage", error);
            localStorage.removeItem('userTokens');
        } finally {
            setIsLoading(false);
        }
    }, []);

    const login = async (data: LoginData) => {
        const response = await AuthService.login(data);
        localStorage.setItem('userTokens', JSON.stringify(response.data));
        setUser(response.data);
    };

    const logout = () => {
        localStorage.removeItem('userTokens');
        setUser(null);
        // We might want to also call a backend logout endpoint in the future
    };
    
    const value = { user, login, logout, isLoading };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};