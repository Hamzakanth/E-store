// ═══════════════════════════════════════
// TECHVERSE SERVER — Express + Socket.io entry point
// ═══════════════════════════════════════
import 'dotenv/config';
import express from 'express';
import { createServer } from 'http';
import { Server as SocketIO } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import connectDB from './config/db.js';
import errorHandler from './middleware/errorHandler.js';
import socketHandler from './socket/socketHandler.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import chatRoutes from './routes/chatRoutes.js';

// Payment webhook (needs raw body)
import { handleWebhook } from './controllers/paymentController.js';

// ── Initialize Express ──
const app = express();
const httpServer = createServer(app);

const ALLOWED_ORIGINS = (process.env.CLIENT_URL || 'http://localhost:5173,http://localhost:5174').split(',');

// ── Socket.io — initialized on httpServer, NOT app ──
const io = new SocketIO(httpServer, {
  cors: {
    origin: ALLOWED_ORIGINS,
    methods: ['GET', 'POST'],
  },
});
socketHandler(io);

// ═══════════════════════════════════════
// MIDDLEWARE ORDER MATTERS
// ═══════════════════════════════════════

// 1. Stripe webhook MUST come BEFORE express.json() — needs raw body
app.post(
  '/api/payments/webhook',
  express.raw({ type: 'application/json' }),
  handleWebhook
);

// 2. Standard middleware
app.use(cors({
  origin: true,
  credentials: true,
}));
app.use(helmet({
  crossOriginResourcePolicy: false,
  crossOriginOpenerPolicy: false,
  contentSecurityPolicy: false,
}));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ═══════════════════════════════════════
// API ROUTES
// ═══════════════════════════════════════
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/chat', chatRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'TechVerse API is running 🚀', timestamp: new Date() });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// Global error handler (must be last)
app.use(errorHandler);

// ═══════════════════════════════════════
// START SERVER
// ═══════════════════════════════════════
const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();
  httpServer.listen(PORT, () => {
    console.log(`
╔══════════════════════════════════════╗
║  🚀 TechVerse API Server            ║
║  Port: ${PORT}                         ║
║  Mode: ${process.env.NODE_ENV || 'development'}                ║
║  API:  http://localhost:${PORT}/api     ║
╚══════════════════════════════════════╝
    `);
  });
};

start();
