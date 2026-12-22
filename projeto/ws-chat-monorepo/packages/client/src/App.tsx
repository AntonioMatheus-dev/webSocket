import { useEffect, useState } from 'react';
import { Form } from './Form';
import { MessageList } from './MessageList';
import { createId, createSocket } from './ws';
import './App.css';

const userId = localStorage.getItem('chat-user-id') ?? createId();
localStorage.setItem('chat-user-id', userId);

export function App() {
  const [socket, setSocket] = useState<WebSocket | null>(null);

  useEffect(() => {
    const connection = createSocket();
    setSocket(connection);

    return () => connection.close();
  }, []);

  return (
    <main className="chat">
      <h1>WebSockets</h1>
      <MessageList socket={socket} userId={userId} />
      <Form socket={socket} userId={userId} />
    </main>
  );
}
