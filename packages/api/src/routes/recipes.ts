import { Router } from 'express';
import { generateSchema, scaleSchema, substituteSchema } from '@recipe/shared';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  getOwnedRecipe,
  createGeneratedRecipes,
  scaleOwnedRecipe,
  substituteInOwnedRecipe,
} from '../services/recipeService.js';

export const recipeRouter = Router();
recipeRouter.use(requireAuth);

recipeRouter.post(
  '/generate',
  validateBody(generateSchema),
  asyncHandler(async (req, res) => {
    res.status(201).json({
      recipes: await createGeneratedRecipes(req.userId!, req.body),
    });
  }),
);

recipeRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    res.json(await getOwnedRecipe(req.params.id, req.userId!));
  }),
);

recipeRouter.post(
  '/:id/scale',
  validateBody(scaleSchema),
  asyncHandler(async (req, res) => {
    res.status(201).json(
      await scaleOwnedRecipe(req.params.id, req.userId!, req.body.servings),
    );
  }),
);

recipeRouter.post(
  '/:id/substitute',
  validateBody(substituteSchema),
  asyncHandler(async (req, res) => {
    res.status(201).json(
      await substituteInOwnedRecipe(req.params.id, req.userId!, req.body.swap, req.body.for),
    );
  }),
);
