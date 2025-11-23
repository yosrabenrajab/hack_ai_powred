/**
 * Type definitions for lesson interaction features
 */

// Context item that can be added to chat
export interface ContextItem {
    id: string;
    type: 'text' | 'code' | 'image' | 'quiz' | 'list';
    content: string;
    label: string; // Display name for chip (e.g., "Text: Variables concept")
    componentIndex: number;
}

// Draft component awaiting approval
export interface DraftComponent {
    componentId: string;
    componentIndex: number;
    originalContent: any;
    modifiedContent: any;
    toolUsed: string;
    timestamp: Date;
}

// Tool execution payload
export interface ToolExecutionPayload {
    tool_name: string;
    selected_text: string;
    lesson_context_id?: string;
}

// Tool execution result
export interface ToolExecutionResult {
    content: string;
    tool_name: string;
    tokens_used: number;
    success: boolean;
}

// Available tool
export interface Tool {
    name: string;
    description: string;
    icon?: string;
}

// Chat message
export interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
    context?: string[]; // Labels of context items used
    timestamp?: Date;
}

// Chat send payload
export interface ChatSendPayload {
    message: string;
    lesson_id?: string;
    explicit_context?: string[];
    history?: Array<{ role: string; content: string }>;
}

// Chat response
export interface ChatResponse {
    response: string;
    tokens_used: number;
    context_chunks_used: number;
    success: boolean;
}

// Component update payload
export interface ComponentUpdatePayload {
    component_index: number;
    new_content: any;
}

// Review submission payload
export interface ReviewSubmissionPayload {
    lesson_id: string;
    rating: number;
    comment: string;
}
