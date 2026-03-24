import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import http from 'http';
import { env } from './config/env.js';
import { prisma } from './config/prisma.js';
import authRoutes from './routes/auth.routes.js';
import projectRoutes from './routes/project.routes.js';
import taskRoutes from './routes/task.routes.js';
import { startOverdueJob } from './jobs/overdue.job.js';
import { initSocket } from './socket/index.js';
import { authenticate } from './middleware/auth.js';
import { getMissedEventsForUser } from './services/activity.service.js';

const app = express();
const server = http.createServer(app);
initSocket(server, env.clientUrl);

app.use(helmet());
app.use(cors({ origin: env.clientUrl, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get('/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);
app.get('/api/activity/missed', authenticate, async (req, res) => {
  const events = await getMissedEventsForUser(req.user!.id, req.user!.role);
  res.json(events);
});

startOverdueJob();

server.listen(env.port, async () => {
  await prisma.$connect();
  console.log(`Server running on port ${env.port}`);
});
