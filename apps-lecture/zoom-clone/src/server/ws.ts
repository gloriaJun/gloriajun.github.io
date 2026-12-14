import { Server } from 'http';

import WebSocket, { WebSocketServer } from 'ws';

import { WebSocketMessageData } from '~/common/@types';

export function createWebSocket(server: Server) {
  /**
   * create a WebSocket server
   */
  const ws = new WebSocketServer({ server });

  ws.on('connection', (socket) => {
    let nickname: string | undefined;

    const sendMessageToClient = (message: WebSocketMessageData) => {
      ws.clients.forEach((client) => {
        if (client !== socket && client.readyState === WebSocket.OPEN) {
          client.send(
            JSON.stringify({
              ...message,
              nickname,
            }),
          );
        }
      });
    };

    console.log('🤗 Client connected');
    sendMessageToClient({
      type: 'join',
      payload: '👋 Hello! from new connected client',
    });

    socket.on('message', (message) => {
      const bytes = Array.isArray(message)
        ? Buffer.concat(message)
        : Buffer.from(new Uint8Array(message));

      const { type, payload } = JSON.parse(
        bytes.toString('utf8'),
      ) as WebSocketMessageData;

      switch (type) {
        case 'nickname':
          nickname = payload;
          break;
        default:
          sendMessageToClient({
            type: 'message',
            payload,
          });
      }
    });

    socket.on('close', () => {
      console.log('😢 Client Disconnected!!');
      sendMessageToClient({
        type: 'leave',
        payload: '😢 Bye! one client is disconnected!!',
      });
    });
  });
}
