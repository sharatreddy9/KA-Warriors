
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const connectDB = require('./config/db');

const authRoutes = require('./routes/auth');
const topicRoutes = require('./routes/topics');
const securePapersRoutes = require('./routes/securityPapers');

const app = express();

const PORT = Number(process.env.PORT) || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// 1. Allowed frontend origins
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

// 2. Security headers
app.use(helmet());

// 3. CORS configuration
app.use(
  cors({
    origin(origin, callback) {
      // Allow requests without an Origin header (e.g. server-to-server).
      if (!origin) {
        return callback(null, true);
      }

      // Allow configured frontend origins.
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      // Allow localhost ports only during development.
      if (
        NODE_ENV === 'development' &&
        /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)
      ) {
        return callback(null, true);
      }

      return callback(new Error('Origin not allowed'));
    },
    credentials: true,
  })
);

// 4. Request body size limits
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));

// 5. General API rate limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    message: 'Too many requests. Please try again later.',
  },
});

// 6. Stricter authentication rate limiter
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    message: 'Too many login or registration attempts. Try again later.',
  },
});

// 7. Health check
app.get('/api/health', (_req, res) => {
  const readyState = mongoose.connection.readyState;
  const connected = readyState === 1;

  res.status(connected ? 200 : 503).json({
    status: connected ? 'ok' : 'degraded',
    database: mongoose.connection.name || 'ghost_paper',
    connected,
  });
});

// 8. Apply API rate limiting
app.use('/api/', apiLimiter);

// 9. Application routes
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/topics', topicRoutes);
app.use('/api/secure-papers', securePapersRoutes);

// 10. Handle unknown routes
app.use((_req, res) => {
  res.status(404).json({
    message: 'Endpoint not found',
  });
});

// 11. Central error handler
app.use((err, _req, res, _next) => {
  // Invalid JSON
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      message: 'Invalid JSON request body',
    });
  }

  // MongoDB validation errors
  if (err.name === 'ValidationError') {
    const firstMsg =
      Object.values(err.errors)[0]?.message || 'Validation failed';

    return res.status(400).json({
      message: firstMsg,
    });
  }

  // Duplicate MongoDB records
  if (err.code === 11000) {
    return res.status(409).json({
      message: 'A record with this information already exists',
    });
  }

  // File upload size errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({
      message: 'Uploaded file exceeds the allowed size',
    });
  }

  // CORS errors
  if (err.message === 'Origin not allowed') {
    return res.status(403).json({
      message: 'Request origin is not allowed',
    });
  }

  // Log detailed errors on the server only
  console.error('Server error:', err);

  const statusCode = Number.isInteger(err.status) &&
    err.status >= 400 &&
    err.status < 600
      ? err.status
      : 500;

  res.status(statusCode).json({
    message:
      NODE_ENV === 'production'
        ? 'Internal server error'
        : err.message || 'Internal server error',
  });
});

// 12. Connect MongoDB before starting server
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Ghost Paper API running on port ${PORT}`);
      console.log(`Environment: ${NODE_ENV}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  });

