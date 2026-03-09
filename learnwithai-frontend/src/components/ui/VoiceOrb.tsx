import { useVoice } from '@/context/VoiceContext';
import { Mic } from 'lucide-react';

export const VoiceOrb = () => {
    const { isListening, toggleListening, lastTranscript } = useVoice();

    return (
        <div className="fixed bottom-8 right-8 z-50 flex items-end flex-col space-y-4 pointer-events-none">

            {/* Transcript Bubble */}
            <div className={`
                transition-all duration-500 ease-out transform origin-bottom-right
                bg-black/60 backdrop-blur-md text-white px-4 py-2 rounded-2xl border border-white/10
                mb-2 max-w-xs shadow-2xl
                ${lastTranscript ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-4 scale-90'}
            `}>
                <p className="text-sm font-medium italic">"{lastTranscript}"</p>
            </div>

            {/* The Orb */}
            <div className="relative pointer-events-auto group">
                {/* Ripples when listening */}
                {isListening && (
                    <>
                        <div className="absolute inset-0 rounded-full bg-primary/50 animate-pulse-ring delay-75"></div>
                        <div className="absolute inset-0 rounded-full bg-primary/30 animate-pulse-ring delay-150"></div>
                    </>
                )}

                {/* Main Button */}
                <button
                    onClick={toggleListening}
                    className={`
                        relative flex items-center justify-center w-16 h-16 rounded-full 
                        bg-gradient-to-br from-slate-900 to-black border border-white/10
                        shadow-lg transition-all duration-300 transform hover:scale-105 active:scale-95
                        ${isListening ? 'shadow-[0_0_30px_rgba(59,130,246,0.5)] border-primary/50' : 'hover:shadow-xl'}
                    `}
                    aria-label="Assistant Vocal"
                >
                    {/* Inner Glow */}
                    <div className={`absolute inset-0 rounded-full bg-gradient-to-t from-primary/20 to-transparent opacity-0 transition-opacity duration-300 ${isListening ? 'opacity-100' : ''}`}></div>

                    {isListening ? (
                        <div className="relative z-10 flex items-center justify-center">
                            {/* Animated Waveform Simulation */}
                            <div className="flex space-x-1 h-6 items-center">
                                <div className="w-1 bg-primary animate-[bounce_1s_infinite] h-3"></div>
                                <div className="w-1 bg-primary animate-[bounce_1.2s_infinite] h-5"></div>
                                <div className="w-1 bg-primary animate-[bounce_0.8s_infinite] h-3"></div>
                            </div>
                        </div>
                    ) : (
                        <Mic className="text-slate-400 group-hover:text-white transition-colors" size={24} />
                    )}
                </button>
            </div>
        </div>
    );
};
