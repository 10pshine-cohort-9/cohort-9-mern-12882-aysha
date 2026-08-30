const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const logger = require('./logger');

let io;

const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: { origin: '*' }
  });

  // Authenticate the socket connection using the same JWT access token
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Authentication token missing'));

      const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
      socket.userId = decoded.id;
      next();
    } catch (err) {
      next(new Error('Invalid or expired token'));
    }
  });

  io.on('connection', (socket) => {
    const room = `user:${socket.userId}`;
    socket.join(room);
    logger.info({ userId: socket.userId }, 'Socket connected');

    socket.on('disconnect', () => {
      logger.info({ userId: socket.userId }, 'Socket disconnected');
    });
  });

  return io;
};

// Emits a lightweight event to a single user's room. The frontend simply
// refetches the notes list when it receives this — keeps the payload small
// and avoids the client/server getting out of sync on shape changes.
const emitToUser = (userId, event, payload = {}) => {
  if (!io) return;
  io.to(`user:${userId}`).emit(event, payload);
};

module.exports = { initSocket, emitToUser };
