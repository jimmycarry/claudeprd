'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Session } from '@/lib/types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export function useSessions() {
    const [sessions, setSessions] = useState<Session[]>([]);
    // Start with false to avoid hydration mismatch
    const [isLoading, setIsLoading] = useState(false);
    const [hasMounted, setHasMounted] = useState(false);

    const fetchSessions = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await fetch(`${API_BASE}/chat/sessions`);
            if (response.ok) {
                const data = await response.json();
                setSessions(data);
            }
        } catch {
            // Ignore errors for now
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Only fetch after component has mounted on client
    useEffect(() => {
        setHasMounted(true);
        fetchSessions();
    }, [fetchSessions]);

    const deleteSession = useCallback(async (sessionId: string) => {
        try {
            const response = await fetch(`${API_BASE}/chat/sessions/${sessionId}`, {
                method: 'DELETE',
            });
            if (response.ok) {
                setSessions(prev => prev.filter(s => s.id !== sessionId));
                return true;
            }
        } catch {
            // Ignore errors
        }
        return false;
    }, []);

    const addSession = useCallback((session: Session) => {
        setSessions(prev => {
            const exists = prev.some(s => s.id === session.id);
            if (exists) {
                return prev.map(s => s.id === session.id ? session : s);
            }
            return [session, ...prev];
        });
    }, []);

    return {
        sessions,
        isLoading: !hasMounted || isLoading,
        hasMounted,
        fetchSessions,
        deleteSession,
        addSession,
    };
}
