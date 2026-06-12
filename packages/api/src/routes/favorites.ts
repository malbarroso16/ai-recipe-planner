import { Router } from 'express';
import { favoriteSchema } from '@recipe/shared';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { listFavorites, addFavorite, removeFavorite } from '../services/favoritesService.js';

export const favoriteRouter = Router();
favoriteRouter.use(requireAuth);

favoriteRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    res.json({ favorites: await listFavorites(req.userId!) });
  }),
);

favoriteRouter.post(
  '/',
  validateBody(favoriteSchema),
  asyncHandler(async (req, res) => {
    res.status(201).json(await addFavorite(req.userId!, req.body.recipeId));
  }),
);

favoriteRouter.delete(
  '/:recipeId',
  asyncHandler(async (req, res) => {
    await removeFavorite(req.userId!, req.params.recipeId);
    res.status(204).end();
  }),
);
