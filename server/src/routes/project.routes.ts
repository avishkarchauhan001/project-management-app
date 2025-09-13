import { Router } from 'express';
import { body } from 'express-validator';
import { createProject, getProjects } from '../controllers/project.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.post('/create', authenticate, [
  body('name').notEmpty(),
  body('description').optional().isString(),
  body('teamId').notEmpty(),
  body('priority').optional().isIn(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
  body('status').optional().isIn(['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED', 'ON_HOLD']),
], createProject);

router.get('/', authenticate, getProjects);

export default router;
