import { Router } from 'express';
import { body } from 'express-validator';
import { createTask, getTasks } from '../controllers/task.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

/* ─────────────  POST /api/tasks/create  ───────────── */
router.post(
  '/create',
  authenticate,
  [
    body('title').notEmpty(),
    body('projectId').notEmpty(),
    body('description').optional().isString(),
    body('priority').optional().isIn(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
    body('status').optional().isIn(['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE']),
    body('dueDate').optional().isISO8601(),
    body('assignedToId').optional().isUUID(),
    body('parentTaskId').optional().isUUID(),
    body('estimatedHours').optional().isInt({ min: 0 }),
  ],
  createTask,
);

/* ─────────────  GET /api/tasks  ───────────── */
router.get('/', authenticate, getTasks);

export default router;
