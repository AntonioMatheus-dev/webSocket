import { useEffect, useState } from 'react';
import type { ChatMessage } from '@chat/shared';
import { API_URL } from './ws';

interface MessageListProps {
  socket: WebSocket | null;
  userId: string;
}

export function MessageList({ socket, userId }: MessageListProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  // 1) Carrega histórico inicial via HTTP
  useEffect(() => {
    fetch(`${API_URL}/messages`)
      .then((res) => {
        if (!res.ok) throw new Error(res.statusText);
        return res.json() as Promise<ChatMessage[]>;
      })
      .then(setMessages)
      .catch(console.error);
  }, []);

  // 2) Escuta novas mensagens via WebSocket sem closure stale
  useEffect(() => {
    if (!socket) return;

    const handleMessage = (event: MessageEvent<string>) => {
      const incoming = JSON.parse(event.data) as ChatMessage;
      if (!incoming.id) return;

      setMessages((prev) =>
        prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]
      );
    };

    socket.addEventListener('message', handleMessage);
    return () => socket.removeEventListener('message', handleMessage);
  }, [socket]);

  return (
    <ul className="messages" aria-live="polite">
      {messages.map((msg) => (
        <li
          className={`message ${msg.userId === userId ? 'message--mine' : 'message--theirs'}`}
          key={msg.id}
        >
          <strong>{msg.userId === userId ? 'Me' : 'Them'}:</strong>{' '}
          {msg.content}
        </li>
      ))}
    </ul>
  );
}
