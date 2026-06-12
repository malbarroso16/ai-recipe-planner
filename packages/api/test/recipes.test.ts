import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';

vi.mock('../src/ai/recipeService.js', () => ({
  generateRecipes: vi.fn(async () => [
    {
      title: 'Mock Curry',
      description: 'x',
      servings: 2,
      prepTimeMinutes: 5,
      cookTimeMinutes: 10,
      ingredients: [{ name: 'garlic cloves', quantity: 2, unit: 'clove' }],
      instructions: ['cook'],
      nutrition: { calories: 100, protein: 5, carbs: 10, fat: 3 },
      tags: [],
    },
  ]),
  scaleRecipe: vi.fn(),
  substituteIngredient: vi.fn(),
}));

const { createApp } = await import('../src/app.js');

let mongo: MongoMemoryServer;
const app = createApp();

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});
afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

async function authToken(): Promise<string> {
  const res = await request(app)
    .post('/api/v1/auth/register')
    .send({ email: `u${Date.now()}@x.com`, password: 'password123' });
  return res.body.token as string;
}

describe('POST /recipes/generate', () => {
  it('persists a recipe and returns a typed response with id (not _id)', async () => {
    const token = await authToken();
    const res = await request(app)
      .post('/api/v1/recipes/generate')
      .set('authorization', `Bearer ${token}`)
      .send({ prompt: 'curry', count: 1 });

    expect(res.status).toBe(201);
    expect(res.body.recipes[0].title).toBe('Mock Curry');
    expect(typeof res.body.recipes[0].id).toBe('string');
    expect(res.body.recipes[0]._id).toBeUndefined();
    expect(res.body.recipes[0].ingredients[0].normalizedName).toBe('garlic clove');
  });

  it('rejects unauthenticated requests with 401', async () => {
    const res = await request(app)
      .post('/api/v1/recipes/generate')
      .send({ prompt: 'x' });
    expect(res.status).toBe(401);
  });
});
