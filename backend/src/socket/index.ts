import { Server } from 'socket.io';

let io: Server;

export const initSocket = (httpServer: any, clientUrl: string) => {
  io = new Server(httpServer, {
    cors: { origin: clientUrl, credentials: true }
  });

  io.on('connection', (socket) => {
    socket.on('join', (rooms: string[]) => {
      rooms.forEach((room) => socket.join(room));
    });
  });

  return io;
};

export const getIo = () => io;
