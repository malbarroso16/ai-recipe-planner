import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { User } from '../src/models/user.js';
import { Recipe } from '../src/models/recipe.js';
import { MealPlan } from '../src/models/mealPlan.js';
import { buildGroceryList } from '../src/services/groceryService.js';

let mongo: MongoMemoryServer;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});
afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

it('sums identical ingredients across recipes', async () => {
  const user = await User.create({ email: 'g@x.com', passwordHash: 'x' });
  const mk = (qty: number) =>
    Recipe.create({
      ownerId: user.id,
      title: `R${qty}`,
      servings: 2,
      prepTimeMinutes: 1,
      cookTimeMinutes: 1,
      instructions: ['x'],
      ingredients: [
        { name: 'garlic', normalizedName: 'garlic', quantity: qty, unit: 'clove', canonicalUnit: 'clove' },
      ],
    });

  const r1 = await mk(2);
  const r2 = await mk(3);
  await MealPlan.create({ userId: user.id, recipeId: r1.id, date: new Date('2026-06-01'), mealSlot: 'lunch' });
  await MealPlan.create({ userId: user.id, recipeId: r2.id, date: new Date('2026-06-02'), mealSlot: 'dinner' });

  const list = await buildGroceryList(user.id, new Date('2026-06-01'), new Date('2026-06-30'), 'combined');
  const garlic = list.find((i: any) => i.name === 'garlic');
  expect(garlic.total).toBe(5);
});
