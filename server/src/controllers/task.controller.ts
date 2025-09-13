import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { validationResult } from 'express-validator';

const prisma = new PrismaClient();

/* ─────────────────────────  createTask  ───────────────────────── */
export const createTask = async (req: Request, res: Response) => {
  /* 1️⃣  validate input -------------------------------------------------- */
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  /* 2️⃣  extract body + user -------------------------------------------- */
  const {
    title,
    description,
    projectId,
    priority = 'MEDIUM',
    status = 'TODO',
    dueDate,
    assignedToId,      // optional
    parentTaskId,      // optional
    estimatedHours,    // optional
  } = req.body;

  const createdById = (req as any).user.userId;   // set by auth middleware

  try {
    /* 3️⃣  authorisation: user must be member of the project ------------- */
    const member = await prisma.projectMember.findFirst({
      where: { projectId, userId: createdById },
    });
    if (!member) {
      return res.status(403).json({ success: false, message: 'Not a member of this project' });
    }

    /* 4️⃣  create task --------------------------------------------------- */
    const task = await prisma.task.create({
      data: {
        title,
        description,
        projectId,
        priority,
        status,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        assignedToId,
        parentTaskId,
        estimatedHours,
        createdById,
      },
    });

    return res.status(201).json({ success: true, data: task });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

/* ───────────────────────────  getTasks  ────────────────────────── */
export const getTasks = async (req: Request, res: Response) => {
  const userId = (req as any).user.userId;

  try {
    /* return every task where the user is either the creator or assignee */
    const tasks = await prisma.task.findMany({
      where: {
        OR: [
          { createdById: userId },
          { assignedToId: userId },
        ],
      },
      include: {
        project: true,
        assignedTo: true,
        comments: true,
        attachments: true,
        subtasks: true,
        parentTask: true,
      },
    });

    return res.json({ success: true, data: tasks });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};
