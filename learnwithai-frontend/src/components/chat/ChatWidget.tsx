import React, { useState } from 'react';
import { MessageCircle, X, Send, Loader2 } from 'lucide-react';
import { useLessonInteractionStore } from '../../stores/useLessonInteractionStore';
import { ContextChips } from './ContextChips';
import CourseService from '../../services/CourseService';
import type { ChatMessage } from '../../types/lesson-interaction';
import { toast } from 'sonner';

interface ChatWidgetProps {
    lessonId?: string;
}

export const ChatWidget: React.FC<ChatWidgetProps> = ({ lessonId }) => {
    const {
        isChatOpen,
        activeContextItems,
        removeFromChatContext,
        clearChatContext,
        toggleChat,
        closeChat,
    } = useLessonInteractionStore();

    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSend = async () => {
        if (!inputValue.trim() && activeContextItems.length === 0) {
            toast.error('Please enter a message or add context');
            return;
        }

        // Build explicit context from chips
        const explicitContext = activeContextItems.map((item) => item.content);

        // Add user message to UI
        const userMessage: ChatMessage = {
            role: 'user',
            content: inputValue,
            context: activeContextItems.map((i) => i.label),
            timestamp: new Date(),
        };
        setMessages((prev) => [...prev, userMessage]);

        // Clear input immediately for better UX
        const currentInput = inputValue;
        setInputValue('');

        try {
            setIsLoading(true);

            // Send to backend
            const response = await CourseService.sendChatMessage({
                message: currentInput,
                lesson_id: lessonId,
                explicit_context: explicitContext,
                history: messages.slice(-6).map((m) => ({ role: m.role, content: m.content })),
            });

            // Add AI response
            setMessages((prev) => [
                ...prev,
                {
                    role: 'assistant',
                    content: response.response,
                    timestamp: new Date(),
                },
            ]);

            // Clear context chips after successful send
            clearChatContext();
        } catch (error) {
            console.error('Chat error:', error);
            toast.error('Failed to send message. Please try again.');
            // Restore input on error
            setInputValue(currentInput);
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    if (!isChatOpen) {
        return (
            <button
                onClick={toggleChat}
                className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 bg-primary text-primary-foreground rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-105"
                aria-label="Open chat"
            >
                <MessageCircle className="w-5 h-5" />
                <span className="font-medium">Ask AI</span>
            </button>
        );
    }

    return (
        <div className="fixed bottom-6 right-6 z-50 w-96 max-w-[calc(100vw-3rem)] flex flex-col bg-white dark:bg-gray-900 rounded-lg shadow-2xl border border-gray-200 dark:border-gray-700 animate-in slide-in-from-bottom-4 duration-300">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100">AI Assistant</h3>
                </div>
                <button
                    onClick={closeChat}
                    className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors"
                    aria-label="Close chat"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-96 min-h-[200px]">
                {messages.length === 0 ? (
                    <div className="text-center text-gray-500 dark:text-gray-400 text-sm py-8">
                        <MessageCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>Start a conversation with the AI assistant</p>
                        <p className="text-xs mt-1">Add context from lesson components for better answers</p>
                    </div>
                ) : (
                    messages.map((message, index) => (
                        <div
                            key={index}
                            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                            <div
                                className={`max-w-[80%] rounded-lg px-4 py-2 ${message.role === 'user'
                                        ? 'bg-primary text-primary-foreground'
                                        : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100'
                                    }`}
                            >
                                {message.context && message.context.length > 0 && (
                                    <div className="text-xs opacity-70 mb-1">
                                        Context: {message.context.join(', ')}
                                    </div>
                                )}
                                <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                            </div>
                        </div>
                    ))
                )}
                {isLoading && (
                    <div className="flex justify-start">
                        <div className="bg-gray-100 dark:bg-gray-800 rounded-lg px-4 py-2">
                            <Loader2 className="w-4 h-4 animate-spin text-gray-600 dark:text-gray-400" />
                        </div>
                    </div>
                )}
            </div>

            {/* Context Chips */}
            <ContextChips items={activeContextItems} onRemove={removeFromChatContext} />

            {/* Input Area */}
            <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex gap-2">
                    <textarea
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder="Ask a question..."
                        className="flex-1 resize-none rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary min-h-[40px] max-h-[120px]"
                        rows={1}
                        disabled={isLoading}
                    />
                    <button
                        onClick={handleSend}
                        disabled={isLoading || (!inputValue.trim() && activeContextItems.length === 0)}
                        className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        aria-label="Send message"
                    >
                        <Send className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
};
