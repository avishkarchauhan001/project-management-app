import { Router } from 'express';
import { body } from 'express-validator';
import { createTeam, getTeams } from '../controllers/team.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.post('/create', authenticate, [
  body('name').notEmpty(),
  body('description').optional().isString(),
], createTeam);

router.get('/', authenticate, getTeams);

export default router;
