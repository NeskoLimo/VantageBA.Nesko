import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { rateLimit } from 'express-rate-limit';

import authRouter from './routes/auth';
import sessionRouter from './routes/sessions';
import chatRouter from './routes/chat';
import dashboardRouter from './routes/dashboard';
import { errorHandler } from './middleware/errorHandler';
import { notFound } from './middleware/notFound';

const app = express();
const PORT = process.env.PORT || 4000;

// ── Security ─────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));

// ── Rate limiting ─────────────────────────────
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 200,
  message: { message: 'Too many requests, please slow down.' },
});

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,  // 1 min
  max: 20,
  message: { message: 'AI rate limit reached. Please wait a moment.' },
});

app.use(globalLimiter);

// ── Middleware ───────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// ── Health check ─────────────────────────────
app.get('/health', (_, res) => {
  res.json({ status: 'ok', service: 'VantageBA.Nesko API', version: '0.1.0' });
});

// ── Routes ───────────────────────────────────
app.use('/api/auth',      authRouter);
app.use('/api/sessions',  sessionRouter);
app.use('/api/chat',      aiLimiter, chatRouter);
app.use('/api/dashboard', dashboardRouter);

// ── Error handling ───────────────────────────
app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`⚡ VantageBA.Nesko API running on port ${PORT}`);
  console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
});

export default app;
