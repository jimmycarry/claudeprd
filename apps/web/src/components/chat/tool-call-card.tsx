'use client';

import { useState } from 'react';
import { Wrench, ChevronDown, ChevronUp, Check, Loader2 } from 'lucide-react';
import type { ToolCall } from '@/lib/types';

interface ToolCallCardProps {
    toolCall: ToolCall;
}

export function ToolCallCard({ toolCall }: ToolCallCardProps) {
    const [isExpanded, setIsExpanded] = useState(false);

    const getStatusIcon = () => {
        switch (toolCall.status) {
            case 'running':
                return <Loader2 className="w-4 h-4 animate-spin text-primary" />;
            case 'completed':
                return <Check className="w-4 h-4 text-green-500" />;
            case 'error':
                return <span className="w-4 h-4 text-destructive">✕</span>;
            default:
                return <Wrench className="w-4 h-4 text-muted-foreground" />;
        }
    };

    const getToolDisplayName = () => {
        // Remove mcp__custom-tools__ prefix for display
        return toolCall.name.replace(/^mcp__custom-tools__/, '');
    };

    return (
        <div
            className={`tool-card ${toolCall.status} animate-in`}
            style={{ animationDelay: '0.1s' }}
        >
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-full flex items-center justify-between gap-2"
            >
                <div className="flex items-center gap-2">
                    {getStatusIcon()}
                    <span className="text-sm font-medium text-foreground">
                        {getToolDisplayName()}
                    </span>
                </div>
                {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-muted-foreground" />
                ) : (
                    <ChevronDown className="w-4 h-4 text-muted-foreground" />
                )}
            </button>

            {isExpanded && (
                <div className="mt-3 space-y-2 animate-in">
                    <div>
                        <div className="text-xs text-muted-foreground mb-1">输入参数</div>
                        <pre className="text-xs bg-background/50 rounded p-2 overflow-x-auto">
                            {JSON.stringify(toolCall.input, null, 2)}
                        </pre>
                    </div>
                    {toolCall.output && (
                        <div>
                            <div className="text-xs text-muted-foreground mb-1">输出结果</div>
                            <pre className="text-xs bg-background/50 rounded p-2 overflow-x-auto">
                                {toolCall.output}
                            </pre>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
