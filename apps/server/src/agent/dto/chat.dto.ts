export interface ChatRequestDto {
    message: string;
    sessionId?: string;
}

export interface SessionDto {
    id: string;
    name: string;
    createdAt: string;
    lastMessageAt: string;
}

export interface ToolCallDto {
    id: string;
    name: string;
    input: Record<string, unknown>;
    output?: string;
    status: 'pending' | 'running' | 'completed' | 'error';
}

export interface MessageDto {
    id: string;
    type: 'user' | 'assistant' | 'tool' | 'system';
    content: string;
    toolCalls?: ToolCallDto[];
    timestamp: string;
}

export interface StreamEventDto {
    type: 'init' | 'text' | 'tool_start' | 'tool_end' | 'done' | 'error';
    sessionId?: string;
    content?: string;
    toolCall?: ToolCallDto;
    error?: string;
}
