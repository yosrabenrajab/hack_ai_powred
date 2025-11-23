import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ContextItem, DraftComponent } from '../types/lesson-interaction';
import CourseService from '../services/CourseService';
import { toast } from 'sonner';

interface LessonInteractionState {
    // Active context items for chat
    activeContextItems: ContextItem[];

    // Draft components awaiting approval (keyed by componentId)
    drafts: Map<string, DraftComponent>;

    // Chat widget state
    isChatOpen: boolean;

    // Actions
    addToChatContext: (item: ContextItem) => void;
    removeFromChatContext: (itemId: string) => void;
    clearChatContext: () => void;

    setDraftContent: (componentId: string, draft: DraftComponent) => void;
    approveDraft: (lessonId: string, componentId: string) => Promise<void>;
    rejectDraft: (componentId: string) => void;

    toggleChat: () => void;
    openChat: () => void;
    closeChat: () => void;
}

export const useLessonInteractionStore = create<LessonInteractionState>()(
    persist(
        (set, get) => ({
            activeContextItems: [],
            drafts: new Map(),
            isChatOpen: false,

            // Add item to chat context
            addToChatContext: (item: ContextItem) => {
                set((state) => {
                    // Check if item already exists
                    const exists = state.activeContextItems.some((i) => i.id === item.id);
                    if (exists) {
                        toast.info('This item is already in the chat context');
                        return state;
                    }

                    // Add item and open chat
                    return {
                        activeContextItems: [...state.activeContextItems, item],
                        isChatOpen: true,
                    };
                });
                toast.success('Added to chat context');
            },

            // Remove item from chat context
            removeFromChatContext: (itemId: string) => {
                set((state) => ({
                    activeContextItems: state.activeContextItems.filter((i) => i.id !== itemId),
                }));
            },

            // Clear all context items
            clearChatContext: () => {
                set({ activeContextItems: [] });
            },

            // Set draft content for a component
            setDraftContent: (componentId: string, draft: DraftComponent) => {
                set((state) => {
                    const newDrafts = new Map(state.drafts);
                    newDrafts.set(componentId, draft);
                    return { drafts: newDrafts };
                });
                toast.success('Preview ready! Review and approve or reject the changes.');
            },

            // Approve draft and save to backend
            approveDraft: async (lessonId: string, componentId: string) => {
                const draft = get().drafts.get(componentId);
                if (!draft) {
                    toast.error('Draft not found');
                    return;
                }

                try {
                    // Construct the updated component object
                    // We need to merge the modified content with the original component structure
                    const updatedComponent = { ...draft.originalContent };

                    // Update the content field based on component type
                    if (draft.toolUsed === 'generate_quiz') {
                        // For quiz, the modified content IS the complete component
                        try {
                            const quizData = typeof draft.modifiedContent === 'string'
                                ? JSON.parse(draft.modifiedContent)
                                : draft.modifiedContent;

                            updatedComponent.type = 'quiz';
                            updatedComponent.question = quizData.question;
                            updatedComponent.options = quizData.options;
                            updatedComponent.correct_answer = quizData.correct_answer;
                            updatedComponent.explanation = quizData.explanation;
                        } catch (e) {
                            console.error('Failed to parse quiz data:', e);
                            toast.error('Invalid quiz format');
                            return;
                        }
                    } else {
                        // For text-based tools (summarize, simplify, expand), update the appropriate content field
                        const componentType = updatedComponent.type;

                        if (componentType === 'text') {
                            updatedComponent.text = draft.modifiedContent;
                        } else if (componentType === 'code') {
                            updatedComponent.code = draft.modifiedContent;
                        } else if (componentType === 'list') {
                            // If it's a list, try to split by newlines
                            updatedComponent.items = draft.modifiedContent.split('\n').filter((item: string) => item.trim());
                        } else if (componentType === 'quote') {
                            updatedComponent.text = draft.modifiedContent;
                        } else if (componentType === 'alert') {
                            updatedComponent.text = draft.modifiedContent;
                        } else if (componentType === 'heading') {
                            updatedComponent.text = draft.modifiedContent;
                        } else {
                            // Generic fallback - try to find the main content field
                            // Check common field names
                            if ('text' in updatedComponent) {
                                updatedComponent.text = draft.modifiedContent;
                            } else if ('content' in updatedComponent) {
                                updatedComponent.content = draft.modifiedContent;
                            } else {
                                // Last resort: add as content field
                                updatedComponent.content = draft.modifiedContent;
                            }
                        }
                    }

                    console.log('[DEBUG] Sending to backend:', {
                        lessonId,
                        componentIndex: draft.componentIndex,
                        updatedComponent
                    });

                    // Send update to backend
                    await CourseService.updateLessonComponent(
                        lessonId,
                        draft.componentIndex,
                        updatedComponent
                    );

                    // Remove draft from state
                    set((state) => {
                        const newDrafts = new Map(state.drafts);
                        newDrafts.delete(componentId);
                        return { drafts: newDrafts };
                    });

                    toast.success('Changes saved! Refreshing content...');

                    // Return success so parent can refetch
                    return Promise.resolve();
                } catch (error) {
                    console.error('Error approving draft:', error);
                    toast.error('Failed to save changes. Please try again.');
                    throw error;
                }
            },

            // Reject draft and restore original
            rejectDraft: (componentId: string) => {
                set((state) => {
                    const newDrafts = new Map(state.drafts);
                    newDrafts.delete(componentId);
                    return { drafts: newDrafts };
                });
                toast.info('Changes discarded');
            },

            // Toggle chat widget
            toggleChat: () => {
                set((state) => ({ isChatOpen: !state.isChatOpen }));
            },

            // Open chat widget
            openChat: () => {
                set({ isChatOpen: true });
            },

            // Close chat widget
            closeChat: () => {
                set({ isChatOpen: false });
            },
        }),
        {
            name: 'lesson-interaction-storage',
            // Only persist chat open state, not context items or drafts
            partialize: (state) => ({ isChatOpen: state.isChatOpen }),
        }
    )
);
