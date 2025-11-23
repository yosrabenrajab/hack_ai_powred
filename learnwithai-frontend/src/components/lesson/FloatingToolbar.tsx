import React, { useState } from 'react';
import { Sparkles, MessageCircle, ChevronDown } from 'lucide-react';
import CourseService from '../../services/CourseService';
import { toast } from 'sonner';

interface FloatingToolbarProps {
    onAddToChat: () => void;
    onToolSelect: (toolName: string) => Promise<void>;
}

const TOOLS = [
    { name: 'summarize', label: '📝 Summarize', description: 'Condense into key points' },
    { name: 'simplify', label: '🎯 Simplify', description: 'Explain in simple terms' },
    { name: 'expand', label: '📚 Expand', description: 'Add more details' },
    { name: 'generate_quiz', label: '❓ Generate Quiz', description: 'Create a quiz question' },
];

export const FloatingToolbar: React.FC<FloatingToolbarProps> = ({
    onAddToChat,
    onToolSelect,
}) => {
    const [showToolMenu, setShowToolMenu] = useState(false);
    const [isExecuting, setIsExecuting] = useState(false);

    const handleToolClick = async (toolName: string) => {
        setShowToolMenu(false);
        setIsExecuting(true);
        try {
            await onToolSelect(toolName);
        } catch (error) {
            console.error('Tool execution error:', error);
            toast.error('Failed to execute tool');
        } finally {
            setIsExecuting(false);
        }
    };

    return (
        <div className="absolute -top-12 right-0 z-10 animate-in fade-in slide-in-from-bottom-2 duration-200">
            <div className="flex items-center gap-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg px-3 py-2">
                {/* Add to Chat Button */}
                <button
                    onClick={onAddToChat}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
                    title="Add to chat context"
                >
                    <MessageCircle className="w-4 h-4" />
                    <span>Add to Chat</span>
                </button>

                {/* Divider */}
                <div className="w-px h-6 bg-gray-300 dark:bg-gray-600" />

                {/* Modify Button with Dropdown */}
                <div className="relative">
                    <button
                        onClick={() => setShowToolMenu(!showToolMenu)}
                        disabled={isExecuting}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Modify with AI"
                    >
                        <Sparkles className="w-4 h-4" />
                        <span>{isExecuting ? 'Processing...' : 'Modify'}</span>
                        <ChevronDown className="w-3 h-3" />
                    </button>

                    {/* Tool Dropdown Menu */}
                    {showToolMenu && (
                        <div className="absolute top-full right-0 mt-2 w-56 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
                            {TOOLS.map((tool) => (
                                <button
                                    key={tool.name}
                                    onClick={() => handleToolClick(tool.name)}
                                    className="w-full text-left px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors group"
                                >
                                    <div className="flex items-start gap-2">
                                        <span className="text-base">{tool.label.split(' ')[0]}</span>
                                        <div className="flex-1">
                                            <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                                {tool.label.substring(2)}
                                            </div>
                                            <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                                {tool.description}
                                            </div>
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
