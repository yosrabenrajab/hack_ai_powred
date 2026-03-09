import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthService from '@/services/AuthService';
import { toast } from 'sonner';
import { AuthLayout } from '@/components/AuthLayout';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from '@/context/AuthContext';
import { useVoice } from '@/context/VoiceContext';

type FormData = {
    username: string;
    email: string;
    password: string;
    password2: string;
};

const RegisterPage: React.FC = () => {
    const [formData, setFormData] = useState<FormData>({
        username: '',
        email: '',
        password: '',
        password2: ''
    });
    const [isLoading, setIsLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();
    const { lastTranscript, speak } = useVoice();

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (formData.password !== formData.password2) {
            const msg = "Les mots de passe ne correspondent pas.";
            toast.error(msg);
            speak(msg);
            return;
        }

        try {
            setIsLoading(true);
            await AuthService.register({
                username: formData.username,
                email: formData.email,
                password: formData.password,
                password2: formData.password2
            });

            // Auto login after registration
            await login({ username: formData.username, password: formData.password });
            const successMsg = "Inscription réussie ! Bienvenue sur Learn With AI.";
            toast.success(successMsg);
            speak(successMsg);
            navigate('/dashboard');
        } catch (error: any) {
            let errorMessage = "L'inscription a échoué.";

            if (!error.response) {
                errorMessage = "Impossible de contacter le serveur. Vérifiez votre connexion.";
            } else if (error.response?.data?.message) {
                errorMessage = error.response.data.message;
            } else if (error.response?.data?.detail) {
                errorMessage = error.response.data.detail;
            } else if (error.response?.data) {
                // Try to get first error from object
                const values = Object.values(error.response.data);
                if (values.length > 0 && typeof values[0] === 'string') {
                    errorMessage = values[0] as string;
                } else if (Array.isArray(values[0]) && values[0].length > 0) {
                    errorMessage = values[0][0] as string;
                }
            }

            toast.error(errorMessage);
            speak(`Erreur lors de l'inscription : ${errorMessage}`);
        } finally {
            setIsLoading(false);
        }
    };

    // Voice Control Logic
    React.useEffect(() => {
        if (!lastTranscript) return;
        const command = lastTranscript.toLowerCase();

        console.log("Processing register command:", command);

        // Username
        if (command.includes('utilisateur') || command.includes('username') || command.includes('pseudo') || command.includes('nom') || command.includes('appelle')) {
            const parts = command.split(/utilisateur|username|pseudo|nom|appelle/);
            if (parts.length > 1) {
                const value = parts[parts.length - 1].trim();
                if (value.length > 1) {
                    setFormData(prev => ({ ...prev, username: value.replace(/\s+/g, '') }));
                    speak(`Nom d'utilisateur ${value} pris en compte.`);
                }
            } else {
                document.getElementById('username')?.focus();
            }
        }

        // Email
        if (command.includes('email') || command.includes('courriel')) {
            const parts = command.split(/email|courriel/);
            if (parts.length > 1) {
                const value = parts[parts.length - 1].trim().replace(/\s+/g, '').replace('at', '@').replace('point', '.'); // Smart replace for email
                setFormData(prev => ({ ...prev, email: value }));
                speak(`Email ${value} pris en compte.`);
            } else {
                document.getElementById('email')?.focus();
            }
        }

        // Password
        if (command.includes('mot de passe') || command.includes('password')) {
            // Check if "confirmer" is NOT mentioned to avoid confusion, or handle "confirmer" separately
            if (!command.includes('confirmer') && !command.includes('confirm')) {
                const parts = command.split(/passe|password/);
                if (parts.length > 1) {
                    const value = parts[parts.length - 1].trim();
                    setFormData(prev => ({ ...prev, password: value }));
                    speak("Mot de passe enregistré.");
                } else {
                    document.getElementById('password')?.focus();
                }
            }
        }

        // Confirm Password
        if (command.includes('confirmer') || command.includes('confirm')) {
            const parts = command.split(/confirmer|confirm/);
            if (parts.length > 1) {
                const value = parts[parts.length - 1].trim();
                // If the user says "confirm password X", we might get "password X". Cleanup.
                const cleanValue = value.replace('mot de passe', '').replace('password', '').trim();
                setFormData(prev => ({ ...prev, password2: cleanValue }));
                speak("Confirmation du mot de passe enregistrée.");
            } else {
                // Smart shortcut: Copy password to password2 if they say "Confirmer le mot de passe" without value
                if (formData.password) {
                    setFormData(prev => ({ ...prev, password2: formData.password }));
                    speak("Mot de passe confirmé identique.");
                } else {
                    document.getElementById('password2')?.focus();
                }
            }
        }

        // Submit
        if (command.includes('créer') || command.includes('inscription') || command.includes('register')) {
            speak("Création du compte en cours...");
            const fakeEvent = { preventDefault: () => { } } as React.FormEvent<HTMLFormElement>;
            handleSubmit(fakeEvent);
        }

        // Navigation
        if (command.includes("déjà un compte") || command.includes("connexion")) {
            navigate('/login');
        }

    }, [lastTranscript]);

    return (
        <AuthLayout title="Créer un compte" subtitle="Rejoignez-nous et commencez à apprendre">
            <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-1.5">
                    <Label htmlFor="username" className="text-slate-600 font-medium ml-1">Username</Label>
                    <Input
                        id="username"
                        name="username"
                        placeholder="Choose a username"
                        value={formData.username}
                        onChange={handleInputChange}
                        required
                        className="bg-slate-50 border-0 ring-1 ring-slate-200 focus:ring-2 focus:ring-blue-500 rounded-xl px-4 py-5 text-base transition-all"
                    />
                </div>
                <div className="space-y-1.5">
                    <Label htmlFor="email" className="text-slate-600 font-medium ml-1">Email</Label>
                    <Input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="nom@example.com"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        className="bg-slate-50 border-0 ring-1 ring-slate-200 focus:ring-2 focus:ring-blue-500 rounded-xl px-4 py-5 text-base transition-all"
                    />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                        <Label htmlFor="password" className="text-slate-600 font-medium ml-1">Password</Label>
                        <Input
                            id="password"
                            name="password"
                            type="password"
                            placeholder="••••••••"
                            value={formData.password}
                            onChange={handleInputChange}
                            required
                            className="bg-slate-50 border-0 ring-1 ring-slate-200 focus:ring-2 focus:ring-blue-500 rounded-xl px-4 py-5 text-base transition-all"
                        />
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="password2" className="text-slate-600 font-medium ml-1">Confirm</Label>
                        <Input
                            id="password2"
                            name="password2"
                            type="password"
                            placeholder="••••••••"
                            value={formData.password2}
                            onChange={handleInputChange}
                            required
                            className="bg-slate-50 border-0 ring-1 ring-slate-200 focus:ring-2 focus:ring-blue-500 rounded-xl px-4 py-5 text-base transition-all"
                        />
                    </div>
                </div>

                <Button
                    type="submit"
                    className="w-full py-6 rounded-full text-lg font-bold shadow-lg hover:shadow-blue-500/25 hover:translate-y-[-1px] transition-all bg-gradient-to-r from-blue-600 to-blue-500 mt-4"
                    disabled={isLoading}
                >
                    {isLoading ? "Création..." : "S'inscrire"}
                </Button>
            </form>

            <div className="mt-8 text-center text-sm text-slate-500">
                Already have an account?{" "}
                <Link to="/login" className="text-red-400 hover:text-red-500 font-bold ml-1 transition-colors">
                    Sign in
                </Link>
            </div>
        </AuthLayout>
    );
};

export default RegisterPage;