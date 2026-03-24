import cron from 'node-cron';
import { prisma } from '../config/prisma.js';
import { createActivity, createNotification } from '../services/activity.service.js';

export const startOverdueJob = () => {
  cron.schedule('*/5 * * * *', async () => {
    const overdueTasks = await prisma.task.findMany({
      where: {
        dueDate: { lt: new Date() },
        status: { in: ['TODO', 'IN_PROGRESS'] }
      },
      include: { project: true }
    });

    for (const task of overdueTasks) {
      await prisma.task.update({ where: { id: task.id }, data: { status: 'OVERDUE' } });
      await createActivity({
        actorId: task.createdById,
        taskId: task.id,
        projectId: task.projectId,
        eventType: 'OVERDUE_FLAGGED' as any,
        message: `Task ${task.title} marked overdue`
      });
      await createNotification(task.assignedDeveloperId, 'Task overdue', `${task.title} has become overdue.`);
    }
  });
};
