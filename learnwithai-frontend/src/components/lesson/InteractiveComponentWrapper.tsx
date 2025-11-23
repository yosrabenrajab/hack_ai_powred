import React, { useState } from 'react';
import { FloatingToolbar } from './FloatingToolbar';
import { DraftPreview } from './DraftPreview';
import { useLessonInteractionStore } from '../../stores/useLessonInteractionStore';
import CourseService from '../../services/CourseService';
import type { ContextItem } from '../../types/lesson-interaction';
import { toast } from 'sonner';

interface InteractiveComponentWrapperProps {
    componentId: string;
    componentIndex: number;
    componentType: string;
    componentContent: any;
    children: React.ReactNode;
    lessonId: string;
    onContentUpdate?: () => void; // Callback to refetch course data
}

export const InteractiveComponentWrapper: React.FC<InteractiveComponentWrapperProps> = ({
    componentId,
    componentIndex,
    componentType,
    componentContent,
    children,
    lessonId,
    onContentUpdate,
}) => {
    const [isHovered, setIsHovered] = useState(false);
    const [isApproving, setIsApproving] = useState(false);

    const { drafts, addToChatContext, setDraftContent, approveDraft, rejectDraft } =
        useLessonInteractionStore();

    const draft = drafts.get(componentId);

    // Extract text content for chat context
    const extractTextContent = (): string => {
        if (typeof componentContent === 'string') {
            return componentContent;
        }

        switch (componentType) {
            case 'text':
                return componentContent.content || '';
            case 'code':
                return componentContent.code || '';
            case 'list':
                return componentContent.items?.join('\n') || '';
            case 'quiz':
                return componentContent.question || '';
            default:
                return JSON.stringify(componentContent);
        }
    };

    // Handle adding component to chat context
    const handleAddToChat = () => {
        const textContent = extractTextContent();
        const truncatedText = textContent.length > 100
            ? textContent.substring(0, 100) + '...'
            : textContent;

        const contextItem: ContextItem = {
            id: componentId,
            type: componentType as any,
            content: textContent,
            label: `${componentType}: ${truncatedText}`,
            componentIndex,
        };

        addToChatContext(contextItem);
    };

    // Handle tool execution
    const handleToolExecution = async (toolName: string) => {
        try {
            const textContent = extractTextContent();

            if (!textContent.trim()) {
                toast.error('No content to modify');
                return;
            }

            toast.loading('Processing with AI...', { id: 'tool-execution' });

            const result = await CourseService.executeTool({
                tool_name: toolName,
                selected_text: textContent,
                lesson_context_id: lessonId,
            });

            toast.dismiss('tool-execution');

            if (result.success) {
                // Create draft
                setDraftContent(componentId, {
                    componentId,
                    componentIndex,
                    originalContent: componentContent,
                    modifiedContent: result.content,
                    toolUsed: toolName,
                    timestamp: new Date(),
                });
            } else {
                toast.error('Tool execution failed');
            }
        } catch (error) {
            console.error('Tool execution error:', error);
            toast.dismiss('tool-execution');
            toast.error('Failed to execute tool. Please try again.');
        }
    };

    // Handle draft approval
    const handleApprove = async () => {
        setIsApproving(true);
        try {
            await approveDraft(lessonId, componentId);
            // Trigger parent to refetch course data
            if (onContentUpdate) {
                onContentUpdate();
            }
        } catch (error) {
            setIsApproving(false);
        }
    };

    // Handle draft rejection
    const handleReject = () => {
        rejectDraft(componentId);
    };

    return (
        <div
            className="relative group"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* Floating Toolbar - shown on hover when no draft */}
            {isHovered && !draft && (
                <FloatingToolbar
                    onAddToChat={handleAddToChat}
                    onToolSelect={handleToolExecution}
                />
            )}

            {/* Original Content - hidden when draft exists */}
            {!draft && <div>{children}</div>}

            {/* Draft Preview - shown when draft exists */}
            {draft && (
                <DraftPreview
                    content={draft.modifiedContent}
                    toolUsed={draft.toolUsed}
                    onApprove={handleApprove}
                    onReject={handleReject}
                    isApproving={isApproving}
                />
            )}
        </div>
    );
};
