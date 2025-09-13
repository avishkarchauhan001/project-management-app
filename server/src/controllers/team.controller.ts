import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { validationResult } from 'express-validator';

const prisma = new PrismaClient();

export const createTeam = async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { name, description } = req.body;
  const createdById = (req as any).user.userId;  // From JWT middleware

  try {
    const team = await prisma.team.create({
      data: { name, description, createdById },
    });

    // Add creator as admin member
    await prisma.teamMember.create({
      data: { teamId: team.id, userId: createdById, role: 'ADMIN' },
    });

    res.status(201).json({ success: true, data: team });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getTeams = async (req: Request, res: Response) => {
  const userId = (req as any).user.userId;

  try {
    const teams = await prisma.team.findMany({
      where: { teamMembers: { some: { userId } } },
      include: { projects: true, teamMembers: true },
    });
    res.json({ success: true, data: teams });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
