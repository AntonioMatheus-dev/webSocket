const host = window.location.hostname;
const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';

export const WS_URL = `${protocol}//${host}:8081`;
export const API_URL = `http://${host}:4000`;

export function createId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();

  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const random = Math.floor(Math.random() * 16);
    const value = char === 'x' ? random : (random & 0x3) | 0x8;
    return value.toString(16);
  });
}

export function createSocket(): WebSocket {
  const socket = new WebSocket(WS_URL);
  socket.addEventListener('open', () => console.log('WebSocket conectado'));
  socket.addEventListener('close', () => console.log('WebSocket desconectado'));
  return socket;
}
