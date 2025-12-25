'use client';

import { useRef, useEffect } from 'react';
import { User, Bot } from 'lucide-react';
import type { Message } from '@/lib/types';
import { ToolCallCard } from './tool-call-card';

interface MessageListProps {
    messages: Message[];
    isLoading?: boolean;
}

export function MessageList({ messages, isLoading }: MessageListProps) {
    const bottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    if (messages.length === 0) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center p-8">
                <div className="text-center space-y-4 max-w-md">
                    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto breathing">
                        <Bot className="w-8 h-8 text-primary" />
                    </div>
                    <h2 className="text-xl font-semibold text-foreground">
                        开始对话
                    </h2>
                    <p className="text-muted-foreground text-sm">
                        向 Claude 发送消息，体验 AI 助手的强大功能。
                        支持工具调用和会话管理。
                    </p>
                    <div className="flex flex-wrap gap-2 justify-center text-xs">
                        <span className="px-2 py-1 rounded bg-secondary text-secondary-foreground">
                            💡 询问当前时间
                        </span>
                        <span className="px-2 py-1 rounded bg-secondary text-secondary-foreground">
                            🔢 进行数学计算
                        </span>
                        <span className="px-2 py-1 rounded bg-secondary text-secondary-foreground">
                            🔍 模拟搜索
                        </span>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-4">
            {messages.map((message, index) => (
                <div
                    key={message.id}
                    className={`animate-in ${message.type === 'user' ? 'flex justify-end' : 'flex justify-start'
                        }`}
                    style={{ animationDelay: `${index * 0.05}s` }}
                >
                    <div
                        className={`max-w-[80%] rounded-lg p-4 ${message.type === 'user'
                                ? 'message-user'
                                : 'message-assistant'
                            }`}
                    >
                        {/* Message Header */}
                        <div className="flex items-center gap-2 mb-2">
                            {message.type === 'user' ? (
                                <User className="w-4 h-4 text-primary" />
                            ) : (
                                <Bot className="w-4 h-4 text-primary" />
                            )}
                            <span className="text-xs text-muted-foreground">
                                {message.type === 'user' ? '你' : 'Claude'}
                            </span>
                        </div>

                        {/* Tool Calls */}
                        {message.toolCalls && message.toolCalls.length > 0 && (
                            <div className="mb-3 space-y-2">
                                {message.toolCalls.map((toolCall) => (
                                    <ToolCallCard key={toolCall.id} toolCall={toolCall} />
                                ))}
                            </div>
                        )}

                        {/* Message Content */}
                        <div className="text-sm text-foreground whitespace-pre-wrap">
                            {message.content}
                            {message.isStreaming && (
                                <span className="inline-block w-2 h-4 ml-1 bg-primary/50 animate-pulse" />
                            )}
                        </div>
                    </div>
                </div>
            ))}

            {/* Loading Indicator */}
            {isLoading && messages.length > 0 && !messages[messages.length - 1]?.isStreaming && (
                <div className="flex justify-start animate-in">
                    <div className="message-assistant rounded-lg p-4">
                        <div className="typing-indicator flex gap-1">
                            <span></span>
                            <span></span>
                            <span></span>
                        </div>
                    </div>
                </div>
            )}

            <div ref={bottomRef} />
        </div>
    );
}
