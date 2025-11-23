import React, { useMemo } from 'react';
import { Check, X, Sparkles, HelpCircle } from 'lucide-react';

interface DraftPreviewProps {
    content: any;
    toolUsed: string;
    onApprove: () => void;
    onReject: () => void;
    isApproving?: boolean;
}

export const DraftPreview: React.FC<DraftPreviewProps> = ({
    content,
    toolUsed,
    onApprove,
    onReject,
    isApproving = false,
}) => {
    // Format tool name for display
    const toolLabel = toolUsed
        .split('_')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');

    // Parse content if it's a JSON string
    const parsedContent = useMemo(() => {
        if (typeof content === 'string') {
            try {
                return JSON.parse(content);
            } catch {
                return content;
            }
        }
        return content;
    }, [content]);

    // Render content based on tool type
    const renderContent = () => {
        // Generate Quiz - render as MCQ component
        if (toolUsed === 'generate_quiz' && typeof parsedContent === 'object' && parsedContent.question) {
            return (
                <div className="p-6 rounded-xl border bg-card shadow-sm">
                    <div className="flex items-center gap-2 mb-4 text-primary font-semibold">
                        <HelpCircle className="h-5 w-5" />
                        <span>Multiple Choice Question</span>
                    </div>
                    <h4 className="text-lg font-medium mb-4 whitespace-pre-wrap">{parsedContent.question}</h4>
                    <div className="space-y-3">
                        {parsedContent.options && Object.entries(parsedContent.options).map(([key, value]: [string, any]) => (
                            <div key={key} className="flex items-center space-x-2 p-3 rounded-lg border hover:bg-accent transition-colors">
                                <div className="w-5 h-5 rounded-full border-2 border-primary flex items-center justify-center text-xs font-bold text-primary">
                                    {key}
                                </div>
                                <span className="flex-1">{value}</span>
                            </div>
                        ))}
                    </div>
                    {parsedContent.explanation && (
                        <div className="mt-4 p-3 bg-muted rounded-lg">
                            <p className="text-sm font-medium mb-1">Explanation:</p>
                            <p className="text-sm text-muted-foreground">{parsedContent.explanation}</p>
                            <p className="text-xs text-primary mt-2">Correct Answer: {parsedContent.correct_answer}</p>
                        </div>
                    )}
                </div>
            );
        }

        // Default rendering for text content
        if (typeof parsedContent === 'string') {
            return (
                <div className="prose dark:prose-invert max-w-none">
                    <p className="whitespace-pre-wrap">{parsedContent}</p>
                </div>
            );
        }

        // Fallback for unknown formats
        return (
            <div className="text-sm text-gray-600 dark:text-gray-400">
                <pre className="whitespace-pre-wrap">{JSON.stringify(parsedContent, null, 2)}</pre>
            </div>
        );
    };

    return (
        <div className="border-2 border-green-500 dark:border-green-600 rounded-lg bg-green-50 dark:bg-green-950/20 overflow-hidden animate-in fade-in slide-in-from-bottom-3 duration-300">
            {/* Header */}
            <div className="bg-green-100 dark:bg-green-900/30 px-4 py-2 border-b border-green-200 dark:border-green-800">
                <div className="flex items-center gap-2 text-sm font-medium text-green-900 dark:text-green-100">
                    <Sparkles className="w-4 h-4" />
                    <span>Modified with: {toolLabel}</span>
                </div>
            </div>

            {/* Content Preview */}
            <div className="p-4">
                {renderContent()}
            </div>

            {/* Action Buttons */}
            <div className="bg-green-100 dark:bg-green-900/30 px-4 py-3 border-t border-green-200 dark:border-green-800 flex items-center justify-end gap-3">
                <button
                    onClick={onReject}
                    disabled={isApproving}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <X className="w-4 h-4" />
                    <span>Reject</span>
                </button>
                <button
                    onClick={onApprove}
                    disabled={isApproving}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <Check className="w-4 h-4" />
                    <span>{isApproving ? 'Saving...' : 'Approve'}</span>
                </button>
            </div>
        </div>
    );
};
