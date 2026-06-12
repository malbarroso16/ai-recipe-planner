import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { authRouter } from './routes/auth.js';
import { recipeRouter } from './routes/recipes.js';
import { favoriteRouter } from './routes/favorites.js';
import { mealPlanRouter } from './routes/mealPlans.js';
import { groceryRouter } from './routes/groceries.js';
import { errorHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();
  app.use(helmet());
  app.use(cors());
  app.use(express.json());

  app.use((req, _res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
  });

  const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100 });
  app.use('/api/v1/auth', limiter);

  app.get('/health', (_req, res) => res.json({ ok: true }));
  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/recipes', limiter);
  app.use('/api/v1/recipes', recipeRouter);
  app.use('/api/v1/favorites', favoriteRouter);
  app.use('/api/v1/meal-plans', mealPlanRouter);
  app.use('/api/v1/groceries', groceryRouter);

  app.use(errorHandler);
  return app;
}
