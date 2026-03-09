import React from 'react';
import { Bot, Sparkles, Brain, Atom } from 'lucide-react';

export const AiRobot = () => {
    return (
        <div className="relative flex items-center justify-center w-64 h-64">
            {/* --- Background Glows --- */}
            <div className="absolute inset-0 bg-blue-500/20 blur-3xl rounded-full animate-pulse"></div>

            {/* --- Orbiting Elements --- */}
            <div className="absolute inset-0 animate-[spin_10s_linear_infinite]">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-4 h-4 bg-cyan-400 rounded-full blur-[2px] shadow-[0_0_10px_cyan]"></div>
            </div>
            <div className="absolute inset-4 animate-[spin_15s_linear_infinite_reverse] border border-dashed border-white/20 rounded-full"></div>

            {/* --- The Robot Body --- */}
            <div className="relative z-10 flex flex-col items-center animate-float">

                {/* Antennas */}
                <div className="flex gap-8 mb-[-10px] animate-bounce delay-75">
                    <div className="w-1 h-6 bg-slate-400 rounded-full relative">
                        <div className="absolute -top-2 -left-1 w-3 h-3 bg-red-500 rounded-full animate-ping"></div>
                        <div className="absolute -top-2 -left-1 w-3 h-3 bg-red-500 rounded-full"></div>
                    </div>
                </div>

                {/* Head */}
                <div className="relative bg-white dark:bg-slate-900 border-4 border-slate-200 dark:border-slate-700 w-32 h-28 rounded-[2rem] shadow-2xl flex items-center justify-center overflow-hidden">
                    {/* Face Screen */}
                    <div className="absolute inset-2 bg-slate-900 rounded-[1.5rem] flex items-center justify-center gap-4 overflow-hidden group">
                        {/* Eyes */}
                        <div className="w-8 h-10 bg-gradient-to-tr from-cyan-400 to-blue-600 rounded-full animate-[blink_4s_infinite]"></div>
                        <div className="w-8 h-10 bg-gradient-to-tr from-cyan-400 to-blue-600 rounded-full animate-[blink_4s_infinite]"></div>

                        {/* Mouth (optional, usually minimal for robots) */}
                        <div className="absolute bottom-6 w-4 h-2 bg-slate-800 rounded-full opacity-50"></div>

                        {/* Reflection */}
                        <div className="absolute top-2 right-4 w-6 h-6 bg-white opacity-10 rounded-full blur-sm"></div>
                    </div>
                </div>

                {/* Neck */}
                <div className="w-12 h-4 bg-slate-400 rounded-full mt-[-5px] z-0"></div>

                {/* Body Hint */}
                <div className="w-24 h-12 bg-white dark:bg-slate-900 border-4 border-slate-200 dark:border-slate-700 rounded-t-[2rem] mt-[-2px] flex items-center justify-center">
                    <Atom className="text-blue-500 animate-spin-slow w-8 h-8" />
                </div>
            </div>

            {/* Floating Particles */}
            <Sparkles className="absolute top-10 right-0 text-yellow-400 w-6 h-6 animate-pulse" />
            <Brain className="absolute bottom-10 left-0 text-pink-500 w-6 h-6 animate-bounce delay-150" />
        </div>
    );
};
