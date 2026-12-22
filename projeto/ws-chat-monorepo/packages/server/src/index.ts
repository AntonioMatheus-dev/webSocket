import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { Pool } from 'pg';
import { WebSocketServer, WebSocket } from 'ws';
import { z } from 'zod';
import { createGetMessagesHandler } from './messages/messages.controller';
import { insertMessage } from './messages/message.repository';

const HTTP_PORT = Number(process.env.HTTP_PORT ?? 4000);
const WS_PORT = Number(process.env.WS_PORT ?? 8081);

const messageSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().min(1).max(64),
  content: z.string().trim().min(1).max(2000),
  createdAt: z.string().datetime(),
});

interface AliveWebSocket extends WebSocket {
  isAlive?: boolean;
}

const db = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const app = express();
app.use(cors());
app.use(express.json());
app.get('/messages', createGetMessagesHandler(db));

const wss = new WebSocketServer({ port: WS_PORT });

wss.on('connection', (socket: AliveWebSocket) => {
  socket.isAlive = true;

  socket.on('pong', () => {
    socket.isAlive = true;
  });

  socket.on('error', console.error);

  socket.on('message', async (raw) => {
    try {
      const parsedJson = JSON.parse(raw.toString('utf-8'));
      const result = messageSchema.safeParse(parsedJson);

      if (!result.success) {
        socket.send(
          JSON.stringify({ type: 'error', details: result.error.flatten() })
        );
        return;
      }

      // 1) Persiste ANTES de fazer broadcast
      const saved = await insertMessage(db, result.data);

      // 2) Se for duplicada (idempotência), ignora o broadcast
      if (!saved) return;

      const payload = JSON.stringify(saved);

      // 3) Broadcast apenas para clientes abertos
      wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(payload);
        }
      });
    } catch (error) {
      console.error('Erro ao processar mensagem WS:', error);
    }
  });
});

// Heartbeat: derruba conexões silenciosamente desconectadas
const heartbeatInterval = setInterval(() => {
  wss.clients.forEach((client) => {
    const aliveClient = client as AliveWebSocket;
    if (aliveClient.isAlive === false) {
      return aliveClient.terminate();
    }
    aliveClient.isAlive = false;
    aliveClient.ping();
  });
}, 30_000);

wss.on('close', () => clearInterval(heartbeatInterval));

app.listen(HTTP_PORT, () => {
  console.log(`HTTP Server rodando em http://localhost:${HTTP_PORT}`);
  console.log(`WebSocket Server rodando em ws://localhost:${WS_PORT}`);
});
