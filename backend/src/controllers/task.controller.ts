import { Role, TaskStatus } from '@prisma/client';
import { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { createActivity, createNotification } from '../services/activity.service.js';

export const listTasks = async (req: Request, res: Response) => {
  const user = req.user!;
  const { status, priority, projectId } = req.query;

  const where: any = {};
  if (status) where.status = status;
  if (priority) where.priority = priority;
  if (projectId) where.projectId = String(projectId);

  if (user.role === Role.PM) where.project = { createdById: user.id };
  if (user.role === Role.DEVELOPER) where.assignedDeveloperId = user.id;

  const tasks = await prisma.task.findMany({
    where,
    orderBy: { dueDate: 'asc' },
    include: { project: true, assignedDeveloper: true, activityLogs: { orderBy: { createdAt: 'desc' } } }
  });
  res.json(tasks);
};

export const createTask = async (req: Request, res: Response) => {
  const user = req.user!;
  const { title, description, projectId, assignedDeveloperId, priority, dueDate } = req.body;

  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) return res.status(404).json({ message: 'Project not found' });
  if (user.role === Role.PM && project.createdById !== user.id) return res.status(403).json({ message: 'You can only manage your own projects' });

  const task = await prisma.task.create({
    data: { title, description, projectId, assignedDeveloperId, priority, dueDate: new Date(dueDate), createdById: user.id },
    include: { project: true, assignedDeveloper: true }
  });

  await createActivity({ actorId: user.id, taskId: task.id, projectId, eventType: 'TASK_CREATED', message: `Task created: ${task.title}` as any });
  await createNotification(assignedDeveloperId, 'New task assigned', `You were assigned: ${task.title}`);
  res.status(201).json(task);
};

export const updateTaskStatus = async (req: Request, res: Response) => {
  const user = req.user!;
  const { taskId } = req.params;
  const { status } = req.body as { status: TaskStatus };
  const task = await prisma.task.findUnique({ where: { id: taskId }, include: { project: true } });
  if (!task) return res.status(404).json({ message: 'Task not found' });

  if (user.role === Role.DEVELOPER && task.assignedDeveloperId !== user.id) {
    return res.status(403).json({ message: 'You can only update your assigned tasks' });
  }
  if (user.role === Role.PM && task.project.createdById !== user.id) {
    return res.status(403).json({ message: 'You can only update tasks on your own projects' });
  }

  const updated = await prisma.task.update({ where: { id: taskId }, data: { status } });
  await createActivity({ actorId: user.id, taskId: task.id, projectId: task.projectId, eventType: 'STATUS_CHANGED', message: `Task ${task.title} moved to ${status}` as any });
  res.json(updated);
};

export const getDashboard = async (req: Request, res: Response) => {
  const user = req.user!;
  if (user.role === Role.ADMIN) {
    const [users, projects, tasks, overdue] = await Promise.all([
      prisma.user.count(),
      prisma.project.count(),
      prisma.task.count(),
      prisma.task.count({ where: { status: 'OVERDUE' } })
    ]);
    return res.json({ users, projects, tasks, overdue });
  }

  if (user.role === Role.PM) {
    const projects = await prisma.project.findMany({
      where: { createdById: user.id },
      include: { tasks: true }
    });
    return res.json({ projects });
  }

  const tasks = await prisma.task.findMany({ where: { assignedDeveloperId: user.id }, include: { project: true } });
  return res.json({ tasks });
};

export const notifications = async (req: Request, res: Response) => {
  const items = await prisma.notification.findMany({ where: { userId: req.user!.id }, orderBy: { createdAt: 'desc' } });
  const unreadCount = await prisma.notification.count({ where: { userId: req.user!.id, read: false } });
  res.json({ items, unreadCount });
};
