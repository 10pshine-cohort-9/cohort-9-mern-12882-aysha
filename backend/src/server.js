require('dotenv').config();

const http = require('http');
const app = require('./app');
const { sequelize, connectDB } = require('./config/db');
const { initSocket } = require('./config/socket');
const logger = require('./config/logger');

// Import models so Sequelize registers them before sync
require('./models/user.model');
require('./models/note.model');
require('./models/refreshToken.model');

const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();

  // In production, use proper migrations instead of sync({ alter: true })
  await sequelize.sync({ alter: process.env.NODE_ENV !== 'production' });
  logger.info('Database models synced');

  const httpServer = http.createServer(app);
  initSocket(httpServer);
  logger.info('Socket.IO initialized');

  httpServer.listen(PORT, () => {
    logger.info(`Server running on port ${PORT}`);
  });
};

start().catch((err) => {
  logger.error({ err }, 'Failed to start server');
  process.exit(1);
});
