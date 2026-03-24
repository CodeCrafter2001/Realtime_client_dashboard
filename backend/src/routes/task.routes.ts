import { Role } from '@prisma/client';
import { Router } from 'express';
import { createTask, getDashboard, listTasks, notifications, updateTaskStatus } from '../controllers/task.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/authorize.js';

const router = Router();
router.use(authenticate);
router.get('/', listTasks);
router.post('/', authorize(Role.ADMIN, Role.PM), createTask);
router.patch('/:taskId/status', authorize(Role.ADMIN, Role.PM, Role.DEVELOPER), updateTaskStatus);
router.get('/meta/dashboard', getDashboard);
router.get('/meta/notifications', notifications);
export default router;
