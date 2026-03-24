import { EventType, Role } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import { getIo } from '../socket/index.js';

export const createActivity = async ({
  actorId,
  eventType,
  message,
  taskId,
  projectId
}: {
  actorId: string;
  eventType: EventType;
  message: string;
  taskId?: string;
  projectId?: string;
}) => {
  const activity = await prisma.activityLog.create({
    data: { actorId, eventType, message, taskId, projectId },
    include: { actor: true, task: true, project: true }
  });

  const io = getIo();
  io.to('role:ADMIN').emit('activity:new', activity);
  if (projectId) io.to(`project:${projectId}`).emit('activity:new', activity);
  if (taskId && activity.task?.assignedDeveloperId) {
    io.to(`user:${activity.task.assignedDeveloperId}`).emit('activity:new', activity);
  }

  return activity;
};

export const createNotification = async (userId: string, title: string, body: string) => {
  const notification = await prisma.notification.create({ data: { userId, title, body } });
  getIo().to(`user:${userId}`).emit('notification:new', notification);
  return notification;
};

export const getMissedEventsForUser = async (userId: string, role: Role) => {
  if (role === 'ADMIN') {
    return prisma.activityLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 20,
      include: { actor: true, task: true, project: true }
    });
  }

  if (role === 'PM') {
    const projects = await prisma.project.findMany({ where: { createdById: userId }, select: { id: true } });
    const projectIds = projects.map((p) => p.id);
    return prisma.activityLog.findMany({
      where: { OR: [{ projectId: { in: projectIds } }, { task: { projectId: { in: projectIds } } }] },
      orderBy: { createdAt: 'desc' },
      take: 20,
      include: { actor: true, task: true, project: true }
    });
  }

  return prisma.activityLog.findMany({
    where: { task: { assignedDeveloperId: userId } },
    orderBy: { createdAt: 'desc' },
    take: 20,
    include: { actor: true, task: true, project: true }
  });
};
