'use client';

import { useState, useRef, useEffect, KeyboardEvent } from 'react';
import { Send, Square } from 'lucide-react';

interface ChatInputProps {
    onSend: (message: string) => void;
    onStop?: () => void;
    isLoading?: boolean;
    placeholder?: string;
}

export function ChatInput({
    onSend,
    onStop,
    isLoading = false,
    placeholder = '输入消息...',
}: ChatInputProps) {
    const [value, setValue] = useState('');
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // Auto-resize textarea
    useEffect(() => {
        const textarea = textareaRef.current;
        if (textarea) {
            textarea.style.height = 'auto';
            textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
        }
    }, [value]);

    const handleSend = () => {
        if (!value.trim() || isLoading) return;
        onSend(value.trim());
        setValue('');
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div className="border-t border-border bg-background/80 backdrop-blur-sm p-4">
            <div className="max-w-3xl mx-auto">
                <div className="relative flex items-end gap-2">
                    <textarea
                        ref={textareaRef}
                        value={value}
                        onChange={(e) => setValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={placeholder}
                        disabled={isLoading}
                        rows={1}
                        className="linear-input resize-none min-h-[48px] pr-12"
                    />
                    <div className="absolute right-2 bottom-2">
                        {isLoading ? (
                            <button
                                onClick={onStop}
                                className="p-2 rounded-md bg-destructive text-destructive-foreground hover:bg-destructive/90 transition-all"
                                title="停止生成"
                            >
                                <Square className="w-4 h-4" />
                            </button>
                        ) : (
                            <button
                                onClick={handleSend}
                                disabled={!value.trim()}
                                className="p-2 rounded-md bg-primary text-primary-foreground hover:brightness-110 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                title="发送消息"
                            >
                                <Send className="w-4 h-4" />
                            </button>
                        )}
                    </div>
                </div>
                <div className="text-xs text-muted-foreground mt-2 text-center">
                    按 Enter 发送，Shift + Enter 换行
                </div>
            </div>
        </div>
    );
}
