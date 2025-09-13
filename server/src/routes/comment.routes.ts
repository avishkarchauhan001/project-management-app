import { Router } from 'express';
import { body, param } from 'express-validator';
import { createComment, getComments } from '../controllers/comment.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

/* POST /api/comments/create */
router.post(
  '/create',
  authenticate,
  [
    body('taskId').notEmpty().isUUID(),
    body('content').notEmpty().isString().isLength({ min: 1, max: 2_000 }),
  ],
  createComment,
);

/* GET /api/comments/:taskId */
router.get(
  '/:taskId',
  authenticate,
  [param('taskId').isUUID()],
  getComments,
);

export default router;
