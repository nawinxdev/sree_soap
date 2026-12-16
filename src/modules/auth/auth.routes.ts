import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { validate } from '../../common/middleware/validate';
import { env } from '../../config/env';
import { loginController, registerController } from './auth.controller';
import { loginSchema, registerSchema } from './auth.schema';

export const authRouter = Router();

const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => env.NODE_ENV === 'test',
  message: {
    status: 429,
    error: 'TOO_MANY_REQUESTS',
    message: 'Too many authentication attempts, please try again later',
    details: [],
  },
});

authRouter.post(
  '/register',
  authRateLimiter,
  validate({ body: registerSchema }),
  registerController,
);

authRouter.post(
  '/login',
  authRateLimiter,
  validate({ body: loginSchema }),
  loginController,
);
