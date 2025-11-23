import React from 'react';
import { X } from 'lucide-react';
import type { ContextItem } from '../../types/lesson-interaction';

interface ContextChipsProps {
    items: ContextItem[];
    onRemove: (itemId: string) => void;
}

export const ContextChips: React.FC<ContextChipsProps> = ({ items, onRemove }) => {
    if (items.length === 0) {
        return null;
    }

    return (
        <div className="border-t border-gray-200 dark:border-gray-700 p-3 bg-gray-50 dark:bg-gray-800/50">
            <div className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2">
                Active Context:
            </div>
            <div className="flex flex-wrap gap-2">
                {items.map((item) => (
                    <div
                        key={item.id}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 rounded-full text-xs font-medium group hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors"
                        title={item.content}
                    >
                        <span className="max-w-[150px] truncate">{item.label}</span>
                        <button
                            onClick={() => onRemove(item.id)}
                            className="hover:bg-blue-200 dark:hover:bg-blue-800 rounded-full p-0.5 transition-colors"
                            aria-label="Remove from context"
                        >
                            <X className="w-3 h-3" />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};
