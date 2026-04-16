import { Router } from 'express';
import { listUsers, createUser } from './user.controller';
import { validationMiddleware } from '../../middlewares/validation.middleware';
import { createUserSchema } from './user.validation';

const router = Router();

router.get('/', listUsers);
router.post('/', validationMiddleware(createUserSchema), createUser);

export default router;
