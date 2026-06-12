import { Router } from 'express';
import { registerSchema, loginSchema } from '@recipe/shared';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validateBody } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { registerUser, loginUser, getUserProfile } from '../services/authService.js';

export const authRouter = Router();

authRouter.post(
  '/register',
  validateBody(registerSchema),
  asyncHandler(async (req, res) => {
    res.status(201).json(
      await registerUser(req.body.email, req.body.password, req.body.dietaryPreferences),
    );
  }),
);

authRouter.post(
  '/login',
  validateBody(loginSchema),
  asyncHandler(async (req, res) => {
    res.json(await loginUser(req.body.email, req.body.password));
  }),
);

authRouter.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json(await getUserProfile(req.userId!));
  }),
);
