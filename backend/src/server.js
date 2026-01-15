import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import battleRoutes from './routes/battle.routes.js';
import photoRoutes from './routes/photo.routes.js';
import { errorHandler } from './middleware/error.middleware.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV 
  });
});

// Routes
app.use('/api/battles', battleRoutes);
app.use('/api/photos', photoRoutes);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler (must be last)
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`
🚀 Frame Wars Backend
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ Server running on http://localhost:${PORT}
🌍 Environment: ${process.env.NODE_ENV || 'development'}
📡 Arbitrum RPC: ${process.env.ARBITRUM_RPC_URL ? '✓' : '✗'}
🎨 IPFS (Pinata): ${process.env.PINATA_API_KEY ? '✓' : '✗'}
🤖 Claude AI: ${process.env.ANTHROPIC_API_KEY ? '✓' : '✗'}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `);
});

export default app;