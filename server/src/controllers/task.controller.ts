import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { validationResult } from 'express-validator';
import { isProjectManager } from '../utils/authorization';
import multer from 'multer';
import cloudinary from '../config/cloudinary';

const prisma = new PrismaClient();

/* ─────────────────────────  createTask  ────────────────────────── */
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

    /* 5️⃣  Emit Socket.io event for real-time update --------------------- */
    req.app.get('io').emit('newTask', task);

    return res.status(201).json({ success: true, data: task });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

/* ───────────────────────────  getTasks  ─────────────────────────── */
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

/* PATCH /api/tasks/:id — creator OR project manager */
export const updateTask = async (req: Request, res: Response) => {
  const { id }  = req.params;
  const userId  = (req as any).user.userId;

  /* optional body-field validation results */
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  try {
    const task = await prisma.task.findUnique({ where: { id } });
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    const manager = await isProjectManager(userId, task.projectId);
    const creator = task.createdById === userId;
    if (!manager && !creator) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const updated = await prisma.task.update({ where: { id }, data: req.body });
    return res.json({ success: true, data: updated });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

/* DELETE /api/tasks/:id — creator OR project manager */
export const deleteTask = async (req: Request, res: Response) => {
  const { id }  = req.params;
  const userId  = (req as any).user.userId;

  try {
    const task = await prisma.task.findUnique({ where: { id } });
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    const manager = await isProjectManager(userId, task.projectId);
    const creator = task.createdById === userId;
    if (!manager && !creator) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await prisma.task.delete({ where: { id } });
    return res.json({ success: true, message: 'Task deleted' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const storage = multer.memoryStorage();
const upload = multer({ storage });

export const attachFile = [
  upload.single('file'),
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const userId = (req as any).user.userId;

    const task = await prisma.task.findUnique({ where: { id } });
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    const manager = await isProjectManager(userId, task.projectId);
    const creator = task.createdById === userId;
    if (!manager && !creator) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    // Upload to Cloudinary
    const result: any = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream((error, result) => {
        if (error) return reject(error);
        resolve(result);
      });
      stream.end((req.file as Express.Multer.File).buffer);
    });

    // Create new TaskAttachment record
    const attachment = await prisma.taskAttachment.create({
      data: {
        fileName: req.file.originalname,
        filePath: result.secure_url,
        fileSize: req.file.size,
        mimeType: req.file.mimetype,
        taskId: id,
        uploadedById: userId,
      },
    });

    // Optionally fetch updated task with attachments
    const updatedTask = await prisma.task.findUnique({
      where: { id },
      include: { attachments: true },
    });

    return res.json({ success: true, data: updatedTask });
  }
];
