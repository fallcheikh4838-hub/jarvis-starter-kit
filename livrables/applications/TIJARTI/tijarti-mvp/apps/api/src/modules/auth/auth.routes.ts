import { Router } from 'express';
import { authController } from './auth.controller';
import { validateBody } from '../../middleware/validation.middleware';
import { authMiddleware } from '../../middleware/auth.middleware';
import { loginSchema, registerSchema, refreshTokenSchema } from '@tijarti/shared';

const router = Router();

router.post(
  '/register',
  validateBody(registerSchema),
  authController.register.bind(authController)
);

router.post(
  '/login',
  validateBody(loginSchema),
  authController.login.bind(authController)
);

router.post(
  '/refresh',
  validateBody(refreshTokenSchema),
  authController.refresh.bind(authController)
);

router.post(
  '/logout',
  authMiddleware,
  authController.logout.bind(authController)
);

export default router;
