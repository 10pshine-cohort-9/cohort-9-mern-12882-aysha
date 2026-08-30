const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const pinoHttp = require('pino-http');

const logger = require('./config/logger');
const errorMiddleware = require('./middlewares/error.middleware');
const notFoundMiddleware = require('./middlewares/notFound.middleware');

const authRoutes = require('./routes/auth.routes');
const noteRoutes = require('./routes/note.routes');
const trashRoutes = require('./routes/trash.routes');
const shareRoutes = require('./routes/share.routes');

const app = express();

// --- Core middlewares ---
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- Request logging (every request/response logged via Pino) ---
// Share tokens are redacted from logged URLs so they never end up in log files
// (a leaked log line would otherwise grant access to that shared note).
app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        req.url = req.url.replace(/(\/share\/)[^/?]+/i, '$1[REDACTED]');
        return req;
      }
    }
  })
);

// --- Health check ---
app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));

// --- Routes ---
app.use('/api/auth', authRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/trash', trashRoutes);
app.use('/api/share', shareRoutes); // public, no auth

// --- 404 + global error handler (always last) ---
app.use(notFoundMiddleware);
app.use(errorMiddleware);

module.exports = app;
