import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from './AuthContext';

// Types for Speech Recognition (native browser API)
interface IWindow extends Window {
    webkitSpeechRecognition: any;
    SpeechRecognition: any;
}

interface VoiceContextType {
    isListening: boolean;
    toggleListening: () => void;
    speak: (text: string) => void;
    lastTranscript: string;
}

const VoiceContext = createContext<VoiceContextType | undefined>(undefined);

export const VoiceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [isListening, setIsListening] = useState(false);
    const [recognition, setRecognition] = useState<any>(null);
    const [lastTranscript, setLastTranscript] = useState('');
    const navigate = useNavigate();
    const location = useLocation();

    // Initialize Speech Synthesis (TTS)
    const speak = useCallback((text: string) => {
        // Cancel any current speech to avoid overlapping
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'fr-FR'; // French by default based on user language
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        window.speechSynthesis.speak(utterance);
    }, []);

    const isListeningRef = React.useRef(isListening);
    // Keep ref in sync
    useEffect(() => {
        isListeningRef.current = isListening;
    }, [isListening]);

    const { logout } = useAuth(); // Access logout function

    // Handle Global Navigation Commands
    const handleGlobalCommands = useCallback((command: string) => {
        // Basic Navigation
        if (command.includes('connexion') || command.includes('login')) {
            speak("Navigation vers la page de connexion.");
            navigate('/login');
        } else if (command.includes('inscription') || command.includes('créer un compte')) {
            speak("Navigation vers la page d'inscription.");
            navigate('/register');
        } else if (command.includes('accueil') || command.includes('dashboard')) {
            speak("Retour à l'accueil.");
            navigate('/dashboard');
        } else if (command.includes('déconnexion') || command.includes('logout') || command.includes('se déconnecter') || command.includes('déconnecter')) {
            speak("Déconnexion en cours. À bientôt.");
            logout();
            navigate('/login');
        } else if (command.includes('stop') || command.includes('arrêter')) {
            // We can't easily call toggleListening from here if it depends on state, 
            // but we can set state directly or use a ref for the toggle function? 
            // Actually, we can just set isListening(false).
            setIsListening(false);
            speak("Reconnaissance vocale arrêtée.");
        }
    }, [navigate, speak, logout]);

    // Initialize Speech Recognition (STT) - ONCE
    useEffect(() => {
        const { webkitSpeechRecognition, SpeechRecognition } = window as unknown as IWindow;
        const SpeechRecognitionApi = SpeechRecognition || webkitSpeechRecognition;

        if (SpeechRecognitionApi) {
            const recognitionInstance = new SpeechRecognitionApi();
            recognitionInstance.continuous = true;
            recognitionInstance.interimResults = false;
            recognitionInstance.lang = 'fr-FR';

            recognitionInstance.onstart = () => {
                console.log('Voice recognition started');
            };

            recognitionInstance.onresult = (event: any) => {
                const transcript = event.results[event.results.length - 1][0].transcript.trim().toLowerCase();
                console.log('Heard:', transcript);
                // Visual feedback for the user
                toast.message("🎤 Entendu : " + transcript, { duration: 2000 });

                setLastTranscript(transcript);
                handleGlobalCommands(transcript);
            };

            recognitionInstance.onerror = (event: any) => {
                console.error('Voice recognition error', event.error);
                if (event.error === 'not-allowed') {
                    setIsListening(false);
                    speak("L'accès au microphone a été refusé.");
                }
            };

            recognitionInstance.onend = () => {
                // Reliable restart using Ref
                if (isListeningRef.current) {
                    console.log('Voice recognition ended... restarting.');
                    try {
                        recognitionInstance.start();
                    } catch (e) {
                        // Ignore
                    }
                }
            };

            setRecognition(recognitionInstance);
        } else {
            console.warn('Speech Recognition API not supported in this browser.');
            speak("Désolé, votre navigateur ne supporte pas la reconnaissance vocale.");
        }
    }, [handleGlobalCommands]); // Run once on mount

    // Manage Start/Stop based on state
    useEffect(() => {
        if (!recognition) return;

        if (isListening) {
            try {
                recognition.start();
            } catch (e) {
                // It might be already running, which is fine
                console.log("Already started or error starting:", e);
            }
        } else {
            recognition.stop();
        }
    }, [isListening, recognition]);

    // ... commands ...

    const toggleListening = () => {
        if (!recognition) return;

        // Just toggle state, the effect will handle the actual start/stop
        if (isListening) {
            setIsListening(false);
            speak("Assistant vocal désactivé.");
        } else {
            setIsListening(true);
            speak("Assistant vocal activé. Je vous écoute.");
        }
    };

    // Announce Page Changes
    useEffect(() => {
        // Small delay to ensure page load feels ready
        const timer = setTimeout(() => {
            if (location.pathname === '/login') {
                speak("Vous êtes sur la page de connexion. Dites 'email' pour saisir votre email, ou 'mot de passe' pour le mot de passe.");
            } else if (location.pathname === '/register') {
                speak("Vous êtes sur la page d'inscription. Dites 'nom' pour commencer.");
            } else if (location.pathname === '/dashboard') {
                speak("Bienvenue sur votre tableau de bord.");
            }
        }, 500);
        return () => clearTimeout(timer);
    }, [location.pathname]);

    return (
        <VoiceContext.Provider value={{ isListening, toggleListening, speak, lastTranscript }}>
            {children}
        </VoiceContext.Provider>
    );
};

export const useVoice = () => {
    const context = useContext(VoiceContext);
    if (context === undefined) {
        throw new Error('useVoice must be used within a VoiceProvider');
    }
    return context;
};
