import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useVoice } from '@/context/VoiceContext';
import { toast } from 'sonner';
import { AuthLayout } from '@/components/AuthLayout';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type FormData = {
    username: string;
    password: string;
};

const LoginPage: React.FC = () => {
    const [formData, setFormData] = useState<FormData>({
        username: '',
        password: ''
    });
    const [isLoading, setIsLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();
    const { lastTranscript, speak } = useVoice(); // Voice Context

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        try {
            setIsLoading(true);
            await login(formData);
            toast.success("Login successful!");
            navigate('/dashboard');
        } catch (error: any) {
            let errorMessage = "Une erreur est survenue.";

            if (!error.response) {
                // Network error (server down, wrong IP, cors, etc)
                errorMessage = "Impossible de contacter le serveur. (Erreur de connexion)";
            } else if (error.response.status === 401) {
                errorMessage = "Nom d'utilisateur ou mot de passe incorrect.";
            } else if (error.response.data?.detail) {
                errorMessage = error.response.data.detail;
            }

            toast.error(errorMessage);
            speak(`Erreur : ${errorMessage}`);
            console.error("Login error:", error);
        } finally {
            setIsLoading(false);
        }
    };

    // Voice Control Logic
    React.useEffect(() => {
        if (!lastTranscript) return;
        const command = lastTranscript.toLowerCase();

        console.log("Processing command:", command);

        // Username handler
        if (command.includes('utilisateur') || command.includes('username') || command.includes('pseudo') || command.includes('nom') || command.includes('identifiant')) {
            const parts = command.split(/utilisateur|username|pseudo|nom|identifiant/);
            // ex: "utilisateur ahmed" -> ["", " ahmed"]
            if (parts.length > 1) {
                const value = parts[parts.length - 1].trim();
                // Simple heuristic: if value is too short, maybe it was just the command
                if (value.length > 1) {
                    setFormData(prev => ({ ...prev, username: value.replace(/\s+/g, '') }));
                    speak(`Nom d'utilisateur ${value} saisi.`);
                    return;
                }
            }
            // Focus if no value
            document.getElementById('username')?.focus();
            speak("Veuillez dicter votre nom d'utilisateur.");
        }

        // Password handler
        if (command.includes('mot de passe') || command.includes('password')) {
            const parts = command.split(/passe|password/);
            if (parts.length > 1) {
                const value = parts[parts.length - 1].trim();
                if (value) {
                    setFormData(prev => ({ ...prev, password: value })); // Allow spaces in password? usually no for simple apps but let's keep it as is
                    speak("Mot de passe saisi.");
                    return;
                }
            }
            document.getElementById('password')?.focus();
            speak("Veuillez dicter votre mot de passe.");
        }

        // Submit handler
        if (command.includes('connecter') || command.includes('valider') || command.includes('login') || command.includes('sign in')) {
            if (formData.username && formData.password) {
                speak("Tentative de connexion en cours...");
                const fakeEvent = { preventDefault: () => { } } as React.FormEvent<HTMLFormElement>;
                handleSubmit(fakeEvent);
            } else {
                speak("Veuillez d'abord remplir le nom d'utilisateur et le mot de passe.");
            }
        }

        // Navigation helper
        if (command.includes("pas de compte") || command.includes("inscription")) {
            navigate('/register');
        }

    }, [lastTranscript]);

    return (
        <AuthLayout title="Please Login" subtitle="Ravis de vous revoir !">
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                    <Label htmlFor="username" className="text-slate-600 font-medium ml-1">Username or Email</Label>
                    <Input
                        id="username"
                        name="username"
                        placeholder="nom.prenom@example.com"
                        value={formData.username}
                        onChange={handleInputChange}
                        required
                        className="bg-slate-50 border-0 ring-1 ring-slate-200 focus:ring-2 focus:ring-blue-500 rounded-xl px-4 py-6 text-base transition-all"
                    />
                </div>
                <div className="space-y-2">
                    <div className="flex items-center justify-between ml-1">
                        <Label htmlFor="password" className="text-slate-600 font-medium">Password</Label>
                        <Link
                            to="#"
                            className="text-sm text-red-400 hover:text-red-500 font-medium transition-colors"
                        >
                            Forgot password?
                        </Link>
                    </div>
                    <Input
                        id="password"
                        name="password"
                        type="password"
                        placeholder="••••••••••••"
                        value={formData.password}
                        onChange={handleInputChange}
                        required
                        className="bg-slate-50 border-0 ring-1 ring-slate-200 focus:ring-2 focus:ring-blue-500 rounded-xl px-4 py-6 text-base transition-all"
                    />
                </div>

                <Button
                    type="submit"
                    className="w-full py-6 rounded-full text-lg font-bold shadow-lg hover:shadow-blue-500/25 hover:translate-y-[-1px] transition-all bg-gradient-to-r from-blue-600 to-blue-500"
                    disabled={isLoading}
                >
                    {isLoading ? "Connexion..." : "Login"}
                </Button>
            </form>

            <div className="mt-8 text-center text-sm text-slate-500">
                Don't have an account?{" "}
                <Link to="/register" className="text-red-400 hover:text-red-500 font-bold ml-1 transition-colors">
                    Register now
                </Link>
            </div>
        </AuthLayout>
    );
};

export default LoginPage;