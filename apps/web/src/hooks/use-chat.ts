'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import type { Message, StreamEvent, ToolCall } from '@/lib/types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5070/api';

// Simple ID generator that doesn't cause hydration issues
let messageIdCounter = 0;
const generateMessageId = () => `msg_${Date.now()}_${++messageIdCounter}`;

export function useChat() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
    const [hasMounted, setHasMounted] = useState(false);
    const abortControllerRef = useRef<AbortController | null>(null);

    useEffect(() => {
        setHasMounted(true);
    }, []);

    const sendMessage = useCallback(async (content: string) => {
        if (!content.trim() || isLoading) return;

        // Add user message
        const userMessage: Message = {
            id: generateMessageId(),
            type: 'user',
            content: content.trim(),
            timestamp: new Date().toISOString(),
        };
        setMessages(prev => [...prev, userMessage]);
        setIsLoading(true);

        // Create assistant message placeholder
        const assistantId = generateMessageId();
        const assistantMessage: Message = {
            id: assistantId,
            type: 'assistant',
            content: '',
            timestamp: new Date().toISOString(),
            isStreaming: true,
            toolCalls: [],
        };
        setMessages(prev => [...prev, assistantMessage]);

        try {
            abortControllerRef.current = new AbortController();

            const response = await fetch(`${API_BASE}/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message: content.trim(),
                    sessionId: currentSessionId,
                }),
                signal: abortControllerRef.current.signal,
            });

            if (!response.ok) {
                throw new Error('Failed to send message');
            }

            const reader = response.body?.getReader();
            if (!reader) throw new Error('No response body');

            const decoder = new TextDecoder();
            let buffer = '';

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n\n');
                buffer = lines.pop() || '';

                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        try {
                            const event: StreamEvent = JSON.parse(line.slice(6));
                            handleStreamEvent(event, assistantId);
                        } catch {
                            // Ignore parse errors
                        }
                    }
                }
            }
        } catch (error) {
            if ((error as Error).name === 'AbortError') return;

            setMessages(prev =>
                prev.map(msg =>
                    msg.id === assistantId
                        ? {
                            ...msg,
                            content: '发生错误，请重试。',
                            isStreaming: false,
                        }
                        : msg
                )
            );
        } finally {
            setIsLoading(false);
            setMessages(prev =>
                prev.map(msg =>
                    msg.id === assistantId ? { ...msg, isStreaming: false } : msg
                )
            );
        }
    }, [currentSessionId, isLoading]);

    const handleStreamEvent = useCallback((event: StreamEvent, assistantId: string) => {
        switch (event.type) {
            case 'init':
                if (event.sessionId) {
                    setCurrentSessionId(event.sessionId);
                }
                break;

            case 'text':
                if (event.content) {
                    setMessages(prev =>
                        prev.map(msg =>
                            msg.id === assistantId
                                ? { ...msg, content: msg.content + event.content }
                                : msg
                        )
                    );
                }
                break;

            case 'tool_start':
                if (event.toolCall) {
                    setMessages(prev =>
                        prev.map(msg =>
                            msg.id === assistantId
                                ? {
                                    ...msg,
                                    toolCalls: [...(msg.toolCalls || []), event.toolCall as ToolCall],
                                }
                                : msg
                        )
                    );
                }
                break;

            case 'tool_end':
                if (event.toolCall) {
                    setMessages(prev =>
                        prev.map(msg =>
                            msg.id === assistantId
                                ? {
                                    ...msg,
                                    toolCalls: msg.toolCalls?.map(tc =>
                                        tc.id === event.toolCall?.id ? event.toolCall : tc
                                    ),
                                }
                                : msg
                        )
                    );
                }
                break;

            case 'error':
                setMessages(prev =>
                    prev.map(msg =>
                        msg.id === assistantId
                            ? {
                                ...msg,
                                content: `错误: ${event.error}`,
                                isStreaming: false,
                            }
                            : msg
                    )
                );
                break;
        }
    }, []);

    const stopGeneration = useCallback(() => {
        abortControllerRef.current?.abort();
        setIsLoading(false);
    }, []);

    const clearMessages = useCallback(() => {
        setMessages([]);
        setCurrentSessionId(null);
    }, []);

    const loadSession = useCallback((sessionId: string) => {
        setCurrentSessionId(sessionId);
        setMessages([]);
    }, []);

    return {
        messages,
        isLoading,
        currentSessionId,
        hasMounted,
        sendMessage,
        stopGeneration,
        clearMessages,
        loadSession,
    };
}
