import { Router } from 'express';
import { login } from './auth.controller';
import { validationMiddleware } from '../../middlewares/validation.middleware';
import { loginSchema } from './auth.validation';

const router = Router();

router.post('/login', validationMiddleware(loginSchema), login);

export default router;
