// Types for the chat application

export interface Session {
    id: string;
    name: string;
    createdAt: string;
    lastMessageAt: string;
}

export interface ToolCall {
    id: string;
    name: string;
    input: Record<string, unknown>;
    output?: string;
    status: 'pending' | 'running' | 'completed' | 'error';
}

export interface Message {
    id: string;
    type: 'user' | 'assistant' | 'system';
    content: string;
    toolCalls?: ToolCall[];
    timestamp: string;
    isStreaming?: boolean;
}

export interface StreamEvent {
    type: 'init' | 'text' | 'tool_start' | 'tool_end' | 'done' | 'error';
    sessionId?: string;
    content?: string;
    toolCall?: ToolCall;
    error?: string;
}
