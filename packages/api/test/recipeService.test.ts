import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

vi.mock('../src/ai/recipeService.js', () => ({
  generateRecipes: vi.fn(async () => [
    {
      title: 'Mock Curry',
      description: 'A curry',
      servings: 2,
      prepTimeMinutes: 10,
      cookTimeMinutes: 20,
      ingredients: [{ name: 'garlic cloves', quantity: 2, unit: 'clove' }],
      instructions: ['Cook everything'],
      nutrition: { calories: 300, protein: 20, carbs: 15, fat: 10 },
      tags: ['dinner'],
    },
  ]),
  scaleRecipe: vi.fn(),
  substituteIngredient: vi.fn(),
}));

const { createGeneratedRecipes, getOwnedRecipe } = await import('../src/services/recipeService.js');

let mongo: MongoMemoryServer;
const OWNER_ID = new mongoose.Types.ObjectId().toString();
const OTHER_ID = new mongoose.Types.ObjectId().toString();

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});
afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

describe('createGeneratedRecipes', () => {
  it('returns RecipeResponse with a plain string id (no _id)', async () => {
    const recipes = await createGeneratedRecipes(OWNER_ID, { prompt: 'curry', count: 1 });
    expect(recipes[0].id).toBeTruthy();
    expect((recipes[0] as any)._id).toBeUndefined();
  });

  it('normalizes ingredient names before storing', async () => {
    const recipes = await createGeneratedRecipes(OWNER_ID, { prompt: 'curry', count: 1 });
    expect(recipes[0].ingredients[0].normalizedName).toBe('garlic clove');
  });
});

describe('getOwnedRecipe', () => {
  it('throws NOT_FOUND when another user tries to read the recipe', async () => {
    const [recipe] = await createGeneratedRecipes(OWNER_ID, { prompt: 'test', count: 1 });
    await expect(getOwnedRecipe(recipe.id, OTHER_ID))
      .rejects.toMatchObject({ code: 'NOT_FOUND' });
  });
});
