'use client';

import { useChat } from '@/hooks/use-chat';
import { useSessions } from '@/hooks/use-sessions';
import { SessionSidebar } from '@/components/chat/session-sidebar';
import { MessageList } from '@/components/chat/message-list';
import { ChatInput } from '@/components/chat/chat-input';

export default function Home() {
  const {
    messages,
    isLoading,
    currentSessionId,
    sendMessage,
    stopGeneration,
    clearMessages,
    loadSession,
  } = useChat();

  const {
    sessions,
    isLoading: isSessionsLoading,
    deleteSession,
    addSession,
  } = useSessions();

  const handleNewSession = () => {
    clearMessages();
  };

  const handleSelectSession = (sessionId: string) => {
    if (sessionId !== currentSessionId) {
      loadSession(sessionId);
    }
  };

  const handleDeleteSession = async (sessionId: string) => {
    await deleteSession(sessionId);
    if (sessionId === currentSessionId) {
      clearMessages();
    }
  };

  // Update sessions when a new session is created
  const handleSendMessage = (message: string) => {
    sendMessage(message);
    // Session will be added when we receive the init event
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <SessionSidebar
        sessions={sessions}
        currentSessionId={currentSessionId}
        onSelectSession={handleSelectSession}
        onNewSession={handleNewSession}
        onDeleteSession={handleDeleteSession}
        isLoading={isSessionsLoading}
      />

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="border-b border-border bg-background/50 backdrop-blur-sm px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-semibold text-foreground">
                Agent Chat
              </h1>
              <p className="text-xs text-muted-foreground">
                Powered by Claude Agent SDK
              </p>
            </div>
            {currentSessionId && (
              <div className="text-xs text-muted-foreground px-3 py-1 rounded-full bg-secondary">
                会话 ID: {currentSessionId.slice(0, 8)}...
              </div>
            )}
          </div>
        </header>

        {/* Messages */}
        <MessageList messages={messages} isLoading={isLoading} />

        {/* Input */}
        <ChatInput
          onSend={handleSendMessage}
          onStop={stopGeneration}
          isLoading={isLoading}
        />
      </main>
    </div>
  );
}
