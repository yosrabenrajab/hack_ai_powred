import React from 'react';
import { AiRobot } from './ui/AiRobot';

interface AuthLayoutProps {
    children: React.ReactNode;
    title: string;
    subtitle?: string;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ children, title, subtitle }) => {
    return (
        <div className="min-h-screen w-full flex bg-white dark:bg-slate-950 overflow-hidden">

            {/* --- Left Side: Illustration & Branding --- */}
            <div className="hidden lg:flex w-1/2 bg-blue-50 dark:bg-slate-900 relative items-center justify-center p-12">
                {/* Abstract Bloom/Blob Background */}
                <div className="absolute top-[-20%] left-[-20%] w-[80%] h-[80%] bg-blue-200/50 rounded-full blur-[100px] animate-pulse"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-purple-200/50 rounded-full blur-[100px]"></div>

                {/* The "Wave" Separator (CSS trick using a large rotated div, slightly simpler than SVG but stable) */}
                <div className="absolute top-0 right-[-10%] bottom-0 w-32 bg-white dark:bg-slate-950 skew-x-[-10deg] blur-xl opacity-50 z-0"></div>

                {/* Content */}
                <div className="relative z-10 flex flex-col items-center text-center">
                    <div className="mb-12 transform scale-125">
                        <AiRobot />
                    </div>
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
                        LearnWithAI
                    </h1>
                    <p className="text-lg text-slate-600 dark:text-slate-400 max-w-md leading-relaxed">
                        Votre assistant pédagogique intelligent. Créez, apprenez et évoluez avec une plateforme qui s'adapte à vous.
                    </p>
                </div>

                {/* Custom Curved Edge on the right (SVG) */}
                <svg className="absolute top-0 right-0 h-full w-24 text-white dark:text-slate-950 translate-x-[1px]" preserveAspectRatio="none" viewBox="0 0 100 100">
                    <path d="M 100 0 L 0 0 C 50 20 20 80 0 100 L 100 100 Z" fill="currentColor" />
                </svg>
            </div>

            {/* --- Right Side: Form --- */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 lg:p-16 relative">
                <div className="absolute top-0 right-0 p-8">
                    <div className="px-4 py-1.5 rounded-full border border-slate-200 text-sm font-medium text-slate-500 hover:bg-slate-50 cursor-pointer transition-colors">
                        Live Demo
                    </div>
                </div>

                <div className="w-full max-w-md space-y-8 animate-fade-in-up">
                    <div className="flex flex-col space-y-2">
                        <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
                            {title}
                        </h2>
                        {subtitle && <p className="text-slate-500">{subtitle}</p>}
                    </div>

                    {children}
                </div>
            </div>
        </div>
    );
};
