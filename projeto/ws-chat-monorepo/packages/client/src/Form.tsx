import { useState, type FormEvent } from 'react';
import type { ChatMessage } from '@chat/shared';
import { createId } from './ws';

interface FormProps {
  socket: WebSocket | null;
  userId: string;
}

export function Form({ socket, userId }: FormProps) {
  const [content, setContent] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed || !socket || socket.readyState !== WebSocket.OPEN) return;

    const message: ChatMessage = {
      id: createId(),
      userId,
      content: trimmed,
      createdAt: new Date().toISOString(),
    };

    socket.send(JSON.stringify(message));
    setContent('');
  };

  return (
    <form className="message-form" onSubmit={handleSubmit}>
      <label htmlFor="message-input">Message:</label>
      <input
        id="message-input"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Digite sua mensagem..."
      />
      <button type="submit">Ok</button>
    </form>
  );
}
