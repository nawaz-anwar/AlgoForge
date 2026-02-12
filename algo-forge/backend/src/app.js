import express from 'express';
import cors from 'cors';
import { config } from './config/env.js';
import { verifyToken } from './middleware/auth.middleware.js';
import { errorHandler } from './middleware/error.middleware.js';
import brokerRoutes from './routes/broker.routes.js';
import backtestRoutes from './routes/backtest.routes.js';
import deploymentRoutes from './routes/deployment.routes.js';
import analyticsRoutes from './routes/analytics.routes.js';

const app = express();

app.use(cors({ origin: config.frontendUrl }));
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

app.use('/api/brokers', verifyToken, brokerRoutes);
app.use('/api/backtest', verifyToken, backtestRoutes);
app.use('/api/deployments', verifyToken, deploymentRoutes);
app.use('/api/analytics', verifyToken, analyticsRoutes);

app.use(errorHandler);

export default app;
