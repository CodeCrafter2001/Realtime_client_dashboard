import { Role } from '@prisma/client';
import { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { createActivity } from '../services/activity.service.js';

export const listProjects = async (req: Request, res: Response) => {
  const user = req.user!;
  const where = user.role === Role.ADMIN ? {} : user.role === Role.PM ? { createdById: user.id } : { tasks: { some: { assignedDeveloperId: user.id } } };
  const projects = await prisma.project.findMany({ where, include: { tasks: true, createdBy: true } });
  res.json(projects);
};

export const createProject = async (req: Request, res: Response) => {
  const user = req.user!;
  const project = await prisma.project.create({
    data: { name: req.body.name, description: req.body.description, createdById: user.id }
  });
  await createActivity({ actorId: user.id, projectId: project.id, eventType: 'PROJECT_CREATED', message: `Project created: ${project.name}` as any });
  res.status(201).json(project);
};
