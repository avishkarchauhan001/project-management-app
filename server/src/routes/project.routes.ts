// import { Router } from 'express';
// import { body } from 'express-validator';
// import { createProject, getProjects } from '../controllers/project.controller';
// import { authenticate } from '../middleware/auth.middleware';

// const router = Router();

// router.post('/create', authenticate, [
//   body('name').notEmpty(),
//   body('description').optional().isString(),
//   body('teamId').notEmpty(),
//   body('priority').optional().isIn(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
//   body('status').optional().isIn(['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED', 'ON_HOLD']),
// ], createProject);

// router.get('/', authenticate, getProjects);

// export default router;

import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  createProject, getProjects,
  updateProject, deleteProject, assignRole
} from '../controllers/project.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

/* POST /api/projects/create */
router.post('/create', authenticate, [
  body('name').notEmpty(),
  body('teamId').notEmpty(),
], createProject);

/* GET /api/projects */
router.get('/', authenticate, getProjects);

/* PATCH /api/projects/:id  (only MANAGER) */
router.patch('/:id', authenticate, [
  param('id').isUUID(),
  body('name').optional().isString(),
  body('status').optional().isIn(['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED', 'ON_HOLD']),
], updateProject);

/* DELETE /api/projects/:id  (only MANAGER) */
router.delete('/:id', authenticate, [param('id').isUUID()], deleteProject);
router.post('/:id/roles', authenticate, assignRole); // New endpoint

export default router;
