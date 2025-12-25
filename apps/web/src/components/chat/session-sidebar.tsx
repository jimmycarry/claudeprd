'use client';

import { Plus, MessageSquare, Trash2 } from 'lucide-react';
import type { Session } from '@/lib/types';

interface SessionSidebarProps {
    sessions: Session[];
    currentSessionId: string | null;
    onSelectSession: (sessionId: string) => void;
    onNewSession: () => void;
    onDeleteSession: (sessionId: string) => void;
    isLoading?: boolean;
}

export function SessionSidebar({
    sessions,
    currentSessionId,
    onSelectSession,
    onNewSession,
    onDeleteSession,
    isLoading,
}: SessionSidebarProps) {
    return (
        <aside className="w-64 h-screen flex flex-col bg-sidebar border-r border-sidebar-border">
            {/* Header */}
            <div className="p-4 border-b border-sidebar-border">
                <button
                    onClick={onNewSession}
                    className="w-full linear-button flex items-center justify-center gap-2 breathing"
                >
                    <Plus className="w-4 h-4" />
                    <span>新对话</span>
                </button>
            </div>

            {/* Session List */}
            <div className="flex-1 overflow-y-auto scrollbar-thin p-2">
                {isLoading ? (
                    <div className="flex items-center justify-center py-8">
                        <div className="typing-indicator flex gap-1">
                            <span></span>
                            <span></span>
                            <span></span>
                        </div>
                    </div>
                ) : sessions.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground text-sm">
                        暂无对话历史
                    </div>
                ) : (
                    <div className="space-y-1">
                        {sessions.map((session) => (
                            <div
                                key={session.id}
                                className={`group linear-sidebar-item ${currentSessionId === session.id ? 'active' : ''
                                    }`}
                                onClick={() => onSelectSession(session.id)}
                            >
                                <MessageSquare className="w-4 h-4 shrink-0" />
                                <span className="flex-1 truncate text-sm">
                                    {session.name}
                                </span>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onDeleteSession(session.id);
                                    }}
                                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-destructive/10 rounded transition-all"
                                >
                                    <Trash2 className="w-3 h-3 text-destructive" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-sidebar-border">
                <div className="text-xs text-muted-foreground text-center">
                    Claude Agent SDK
                </div>
            </div>
        </aside>
    );
}
