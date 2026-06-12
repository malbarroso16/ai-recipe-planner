import { Router } from 'express';
import { mealPlanSchema } from '@recipe/shared';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { listMealPlans, scheduleMeal, removeMealPlan } from '../services/mealPlanService.js';

export const mealPlanRouter = Router();
mealPlanRouter.use(requireAuth);

mealPlanRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const { from, to } = req.query as { from?: string; to?: string };
    res.json({ mealPlans: await listMealPlans(req.userId!, from, to) });
  }),
);

mealPlanRouter.post(
  '/',
  validateBody(mealPlanSchema),
  asyncHandler(async (req, res) => {
    res.status(201).json(await scheduleMeal(req.userId!, req.body));
  }),
);

mealPlanRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await removeMealPlan(req.userId!, req.params.id);
    res.status(204).end();
  }),
);
