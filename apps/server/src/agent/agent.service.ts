import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { query, SDKMessage } from '@anthropic-ai/claude-agent-sdk';
import { customTools } from './custom-tools';
import { SessionDto, StreamEventDto, ToolCallDto } from './dto/chat.dto';

@Injectable()
export class AgentService {
    private sessions: Map<string, SessionDto> = new Map();

    constructor(private configService: ConfigService) { }

    /**
     * Stream a chat response using Claude Agent SDK
     */
    async *streamChat(
        message: string,
        sessionId?: string,
    ): AsyncGenerator<StreamEventDto> {
        const model =
            this.configService.get<string>('ANTHROPIC_MODEL') || 'claude-sonnet-4-5';
        const apiKey = this.configService.get<string>('ANTHROPIC_API_KEY');

        if (!apiKey) {
            yield {
                type: 'error',
                error: 'ANTHROPIC_API_KEY not configured',
            };
            return;
        }

        try {
            const response = query({
                prompt: message,
                options: {
                    model,
                    env: {
                        ANTHROPIC_API_KEY: apiKey,
                    },
                    resume: sessionId,
                    mcpServers: {
                        'custom-tools': customTools,
                    },
                    allowedTools: [
                        'mcp__custom-tools__get_current_time',
                        'mcp__custom-tools__calculate',
                        'mcp__custom-tools__web_search_mock',
                    ],
                    permissionMode: 'acceptEdits',
                    includePartialMessages: true,
                },
            });

            let currentSessionId: string | undefined = sessionId;
            let currentToolCall: ToolCallDto | undefined;
            let textBuffer = '';

            for await (const msg of response) {
                // Handle system init message with session ID
                if (msg.type === 'system' && 'subtype' in msg && msg.subtype === 'init') {
                    currentSessionId = (msg as { session_id: string }).session_id;

                    // Create or update session
                    const now = new Date().toISOString();
                    if (currentSessionId && !this.sessions.has(currentSessionId)) {
                        this.sessions.set(currentSessionId, {
                            id: currentSessionId,
                            name: message.slice(0, 30) + (message.length > 30 ? '...' : ''),
                            createdAt: now,
                            lastMessageAt: now,
                        });
                    } else if (currentSessionId) {
                        const session = this.sessions.get(currentSessionId)!;
                        session.lastMessageAt = now;
                    }

                    yield {
                        type: 'init',
                        sessionId: currentSessionId,
                    };
                }

                // Handle assistant messages
                if (msg.type === 'assistant' && 'message' in msg) {
                    const assistantMsg = msg as SDKMessage & {
                        message?: { content?: Array<{ type: string; text?: string; id?: string; name?: string; input?: unknown }> };
                    };
                    if (assistantMsg.message?.content) {
                        for (const block of assistantMsg.message.content) {
                            if (block.type === 'text' && block.text) {
                                // Send new text delta
                                if (block.text !== textBuffer) {
                                    const delta = block.text.slice(textBuffer.length);
                                    textBuffer = block.text;
                                    if (delta) {
                                        yield {
                                            type: 'text',
                                            content: delta,
                                        };
                                    }
                                }
                            } else if (block.type === 'tool_use' && block.id && block.name) {
                                // Tool call started
                                currentToolCall = {
                                    id: block.id,
                                    name: block.name,
                                    input: (block.input as Record<string, unknown>) || {},
                                    status: 'running',
                                };
                                yield {
                                    type: 'tool_start',
                                    toolCall: currentToolCall,
                                };
                            }
                        }
                    }
                }

                // Handle result messages
                if (msg.type === 'result') {
                    const resultMsg = msg as SDKMessage & { subtype?: string };
                    if (resultMsg.subtype === 'success' && currentToolCall) {
                        currentToolCall.status = 'completed';
                        yield {
                            type: 'tool_end',
                            toolCall: currentToolCall,
                        };
                        currentToolCall = undefined;
                    }
                }
            }

            yield { type: 'done' };
        } catch (error) {
            yield {
                type: 'error',
                error: error instanceof Error ? error.message : 'Unknown error occurred',
            };
        }
    }

    /**
     * Get all sessions
     */
    getSessions(): SessionDto[] {
        return Array.from(this.sessions.values()).sort(
            (a, b) =>
                new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime(),
        );
    }

    /**
     * Get a specific session
     */
    getSession(sessionId: string): SessionDto | undefined {
        return this.sessions.get(sessionId);
    }

    /**
     * Delete a session
     */
    deleteSession(sessionId: string): boolean {
        return this.sessions.delete(sessionId);
    }

    /**
     * Update session name
     */
    updateSessionName(sessionId: string, name: string): SessionDto | undefined {
        const session = this.sessions.get(sessionId);
        if (session) {
            session.name = name;
        }
        return session;
    }
}
