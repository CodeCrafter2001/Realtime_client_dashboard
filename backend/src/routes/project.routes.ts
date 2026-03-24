import { Role } from '@prisma/client';
import { Router } from 'express';
import { createProject, listProjects } from '../controllers/project.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/authorize.js';

const router = Router();
router.use(authenticate);
router.get('/', listProjects);
router.post('/', authorize(Role.ADMIN, Role.PM), createProject);
export default router;
