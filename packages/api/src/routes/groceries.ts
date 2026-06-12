import { Router } from 'express';
import { groceryQuerySchema, type GroceryQuery } from '@recipe/shared';
import { requireAuth } from '../middleware/auth.js';
import { validateQuery } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { buildGroceryList } from '../services/groceryService.js';

export const groceryRouter = Router();
groceryRouter.use(requireAuth);

groceryRouter.get(
  '/',
  validateQuery(groceryQuerySchema),
  asyncHandler(async (req, res) => {
    const { from, to, view } = req.validatedQuery as GroceryQuery;
    const items = await buildGroceryList(
      req.userId!,
      new Date(from),
      new Date(`${to}T23:59:59`),
      view,
    );
    res.json({ view, items });
  }),
);
