import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { validationResult } from 'express-validator';

const prisma = new PrismaClient();

/* ───────── POST /api/comments/create ───────── */
export const createComment = async (req: Request, res: Response) => {
  /* 1. validate body ---------------------------------------------------- */
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { taskId, content } = req.body;
  const authorId = (req as any).user.userId;

  try {
    /* 2. fetch task & its projectId ------------------------------------- */
    const task = await prisma.task.findUnique({
      where: { id: taskId },
      select: { projectId: true },
    });
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    /* 3. ensure user is member of that project -------------------------- */
    const member = await prisma.projectMember.findFirst({
      where: { projectId: task.projectId, userId: authorId },
    });
    if (!member) {
      return res.status(403).json({ success: false, message: 'Not in project' });
    }

    /* 4. create comment ------------------------------------------------- */
    const comment = await prisma.taskComment.create({
      data: { taskId, content, authorId },
      include: { author: true },
    });

    return res.status(201).json({ success: true, data: comment });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

/* ───────── GET /api/comments/:taskId ───────── */
export const getComments = async (req: Request, res: Response) => {
  const { taskId } = req.params;

  try {
    const comments = await prisma.taskComment.findMany({
      where: { taskId },
      orderBy: { createdAt: 'asc' },
      include: { author: true },
    });
    return res.json({ success: true, data: comments });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};
