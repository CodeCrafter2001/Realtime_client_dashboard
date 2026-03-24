import bcrypt from 'bcryptjs';
import { PrismaClient, Role, TaskPriority, TaskStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.notification.deleteMany();
  await prisma.activityLog.deleteMany();
  await prisma.task.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();

  const hash = await bcrypt.hash('Password@123', 10);

  const [admin, pm1, pm2, dev1, dev2, dev3, dev4] = await Promise.all([
    prisma.user.create({ data: { name: 'Admin User', email: 'admin@velozity.com', passwordHash: hash, role: Role.ADMIN } }),
    prisma.user.create({ data: { name: 'PM One', email: 'pm1@velozity.com', passwordHash: hash, role: Role.PM } }),
    prisma.user.create({ data: { name: 'PM Two', email: 'pm2@velozity.com', passwordHash: hash, role: Role.PM } }),
    prisma.user.create({ data: { name: 'Dev One', email: 'dev1@velozity.com', passwordHash: hash, role: Role.DEVELOPER } }),
    prisma.user.create({ data: { name: 'Dev Two', email: 'dev2@velozity.com', passwordHash: hash, role: Role.DEVELOPER } }),
    prisma.user.create({ data: { name: 'Dev Three', email: 'dev3@velozity.com', passwordHash: hash, role: Role.DEVELOPER } }),
    prisma.user.create({ data: { name: 'Dev Four', email: 'dev4@velozity.com', passwordHash: hash, role: Role.DEVELOPER } })
  ]);

  const projects = await Promise.all([
    prisma.project.create({ data: { name: 'Acme Website', description: 'Agency delivery portal', createdById: pm1.id } }),
    prisma.project.create({ data: { name: 'Zen CRM', description: 'CRM dashboard for client', createdById: pm1.id } }),
    prisma.project.create({ data: { name: 'Nova Mobile API', description: 'Backend for mobile app', createdById: pm2.id } })
  ]);

  const tasks = await Promise.all([
    prisma.task.create({ data: { title: 'Create auth module', description: 'JWT auth with refresh cookie', projectId: projects[0].id, assignedDeveloperId: dev1.id, createdById: pm1.id, priority: TaskPriority.HIGH, status: TaskStatus.IN_PROGRESS, dueDate: new Date(Date.now() + 86400000) } }),
    prisma.task.create({ data: { title: 'Build dashboard cards', description: 'Role-wise dashboard widgets', projectId: projects[0].id, assignedDeveloperId: dev2.id, createdById: pm1.id, priority: TaskPriority.MEDIUM, status: TaskStatus.TODO, dueDate: new Date(Date.now() + 2 * 86400000) } }),
    prisma.task.create({ data: { title: 'Socket activity feed', description: 'Live feed and missed events', projectId: projects[1].id, assignedDeveloperId: dev3.id, createdById: pm1.id, priority: TaskPriority.CRITICAL, status: TaskStatus.TODO, dueDate: new Date(Date.now() - 86400000) } }),
    prisma.task.create({ data: { title: 'Task filter API', description: 'Query parameter filters', projectId: projects[2].id, assignedDeveloperId: dev4.id, createdById: pm2.id, priority: TaskPriority.HIGH, status: TaskStatus.DONE, dueDate: new Date(Date.now() + 3 * 86400000) } })
  ]);

  await prisma.activityLog.createMany({
    data: [
      { actorId: pm1.id, projectId: projects[0].id, message: 'Project created: Acme Website', eventType: 'PROJECT_CREATED' },
      { actorId: pm1.id, taskId: tasks[0].id, projectId: projects[0].id, message: 'Task created: Create auth module', eventType: 'TASK_CREATED' },
      { actorId: pm1.id, taskId: tasks[2].id, projectId: projects[1].id, message: 'Task assigned: Socket activity feed', eventType: 'TASK_ASSIGNED' },
      { actorId: dev1.id, taskId: tasks[0].id, projectId: projects[0].id, message: 'Status changed to IN_PROGRESS', eventType: 'STATUS_CHANGED' }
    ]
  });

  await prisma.notification.createMany({
    data: [
      { userId: dev1.id, title: 'New task assigned', body: 'Create auth module assigned to you.' },
      { userId: dev3.id, title: 'Task assigned', body: 'Socket activity feed assigned to you.' }
    ]
  });

  console.log('Seed complete');
  console.log('Login credentials: admin@velozity.com / Password@123');
}

main().finally(async () => prisma.$disconnect());
