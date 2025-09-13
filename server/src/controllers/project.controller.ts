import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { validationResult } from 'express-validator';
import { isProjectManager } from '../utils/authorization';
const prisma = new PrismaClient();

export const createProject = async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { name, description, teamId, priority = 'MEDIUM', status = 'NOT_STARTED' } = req.body;
  const createdById = (req as any).user.userId;

  try {
    // Check if user is in the team
    const teamMember = await prisma.teamMember.findFirst({
      where: { teamId, userId: createdById },
    });
    if (!teamMember) return res.status(403).json({ success: false, message: 'Not authorized in this team' });

    const project = await prisma.project.create({
      data: { name, description, teamId, createdById, priority, status },
    });

    // Add creator as manager
    await prisma.projectMember.create({
      data: { projectId: project.id, userId: createdById, role: 'MANAGER' },
    });

    res.status(201).json({ success: true, data: project });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getProjects = async (req: Request, res: Response) => {
  const userId = (req as any).user.userId;

  try {
    const projects = await prisma.project.findMany({
      where: { projectMembers: { some: { userId } } },
      include: { tasks: true, projectMembers: true, team: true },
    });
    res.json({ success: true, data: projects });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
export const updateProject = async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = (req as any).user.userId;

  if (!(await isProjectManager(userId, id))) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  try {
    const project = await prisma.project.update({
      where: { id },
      data: req.body, // validate fields in route
    });
    return res.json({ success: true, data: project });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

/* ───────── DELETE /api/projects/:id ───────── */
export const deleteProject = async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = (req as any).user.userId;

  if (!(await isProjectManager(userId, id))) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  try {
    await prisma.project.delete({ where: { id } });
    return res.json({ success: true, message: 'Project deleted' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};
export const assignRole = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { userId, role } = req.body;
  // Logic to update role using Prisma
  // e.g., await prisma.projectMember.update({ where: { projectId_userId: { projectId: id, userId } }, data: { role } });
  res.json({ success: true });
};
