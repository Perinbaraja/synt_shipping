import { Router } from 'express';
import { authController } from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth.middleware';
import {
  loginRateLimiter,
  passwordResetRateLimiter,
} from '../middleware/rateLimit.middleware';
import { validateBody } from '../middleware/validate.middleware';
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  updateProfileSchema,
} from '../validators/auth.validator';

const router = Router();

router.post(
  '/login',
  loginRateLimiter,
  validateBody(loginSchema),
  (req, res, next) => authController.login(req, res, next)
);

router.post('/refresh', (req, res, next) =>
  authController.refresh(req, res, next)
);

router.post('/logout', (req, res, next) =>
  authController.logout(req, res, next)
);

router.get('/me', authenticate, (req, res, next) =>
  authController.me(req, res, next)
);

router.patch(
  '/me',
  authenticate,
  validateBody(updateProfileSchema),
  (req, res, next) => authController.updateProfile(req, res, next)
);

router.post(
  '/change-password',
  authenticate,
  validateBody(changePasswordSchema),
  (req, res, next) => authController.changePassword(req, res, next)
);

router.post(
  '/forgot-password',
  passwordResetRateLimiter,
  validateBody(forgotPasswordSchema),
  (req, res, next) => authController.forgotPassword(req, res, next)
);

router.post(
  '/reset-password',
  passwordResetRateLimiter,
  validateBody(resetPasswordSchema),
  (req, res, next) => authController.resetPassword(req, res, next)
);

export { router as authRouter };
