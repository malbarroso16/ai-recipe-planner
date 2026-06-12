import { describe, it, expect, vi, beforeEach } from 'vitest';

const create = vi.fn();
vi.mock('./client.js', () => ({ anthropic: { messages: { create } } }));

const { generateRecipes } = await import('./recipeService.js');

const validRecipe = {
  title: 'Test Soup',
  description: 'A soup',
  servings: 2,
  prepTimeMinutes: 5,
  cookTimeMinutes: 10,
  ingredients: [{ name: 'water', quantity: 500, unit: 'ml' }],
  instructions: ['Boil water'],
  nutrition: { calories: 10, protein: 0, carbs: 1, fat: 0 },
  tags: [],
};

function toolResponse(payload: unknown) {
  return { content: [{ type: 'tool_use', name: 'emit_recipes', input: payload }] };
}

beforeEach(() => create.mockReset());

describe('generateRecipes', () => {
  it('returns validated recipes', async () => {
    create.mockResolvedValueOnce(toolResponse({ recipes: [validRecipe] }));
    const recipes = await generateRecipes({ prompt: 'soup', count: 1 });
    expect(recipes[0].title).toBe('Test Soup');
  });

  it('retries once on invalid output, then succeeds', async () => {
    create
      .mockResolvedValueOnce(toolResponse({ recipes: [{ ...validRecipe, servings: -1 }] }))
      .mockResolvedValueOnce(toolResponse({ recipes: [validRecipe] }));
    const recipes = await generateRecipes({ prompt: 'soup', count: 1 });
    expect(recipes).toHaveLength(1);
    expect(create).toHaveBeenCalledTimes(2);
  });
});
