import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  createTask, getTasks,
  updateTask, deleteTask          // <-- new handlers
} from '../controllers/task.controller';
import { authenticate } from '../middleware/auth.middleware';
import { attachFile } from '../controllers/task.controller';

const router = Router();

/* ───────── POST /api/tasks/create ───────── */
router.post('/create', authenticate, [
  body('title').notEmpty(),
  body('projectId').notEmpty(),
  body('description').optional().isString(),
  body('priority').optional().isIn(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
  body('status').optional().isIn(['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE']),
  body('dueDate').optional().isISO8601(),
  body('assignedToId').optional().isUUID(),
  body('parentTaskId').optional().isUUID(),
  body('estimatedHours').optional().isInt({ min: 0 }),
], createTask);

/* ───────── GET /api/tasks ───────── */
router.get('/', authenticate, getTasks);

/* ───────── PATCH /api/tasks/:id ───────── */
router.patch('/:id', authenticate, [
  param('id').isUUID(),
  body('title').optional().isString(),
  body('status').optional().isIn(['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE']),
], updateTask);

/* ───────── DELETE /api/tasks/:id ───────── */
router.delete('/:id', authenticate, [
  param('id').isUUID(),
], deleteTask);

export default router;
router.post('/:id/attach', authenticate, attachFile);
