import type { AiRecipe } from '@recipe/shared';
import { Recipe } from '../models/recipe.js';
import { normalizeName, canonicalUnit } from '../utils/normalize.js';
import { toRecipeResponse } from '../utils/mappers.js';
import { AppError } from '../utils/AppError.js';
import type { RecipeResponse } from '../types/index.js';
import {
  generateRecipes as aiGenerate,
  scaleRecipe as aiScale,
  substituteIngredient as aiSubstitute,
  type GenerateInput,
} from '../ai/recipeService.js';

function toAiShape(doc: any): AiRecipe {
  return {
    title: doc.title,
    description: doc.description,
    servings: doc.servings,
    prepTimeMinutes: doc.prepTimeMinutes,
    cookTimeMinutes: doc.cookTimeMinutes,
    ingredients: doc.ingredients.map((i: any) => ({
      name: i.name,
      quantity: i.quantity,
      unit: i.unit,
    })),
    instructions: doc.instructions,
    nutrition: doc.nutrition,
    tags: doc.tags,
  };
}

function persistIngredients(ingredients: AiRecipe['ingredients']) {
  return ingredients.map((i) => ({
    name: i.name,
    normalizedName: normalizeName(i.name),
    quantity: i.quantity,
    unit: i.unit,
    canonicalUnit: canonicalUnit(i.unit),
  }));
}

export async function getOwnedRecipe(
  recipeId: string,
  userId: string,
): Promise<RecipeResponse> {
  const recipe = await Recipe.findOne({ _id: recipeId, ownerId: userId });
  if (!recipe) throw new AppError(404, 'NOT_FOUND', 'Recipe not found');
  return toRecipeResponse(recipe);
}

export async function createGeneratedRecipes(
  userId: string,
  input: GenerateInput,
): Promise<RecipeResponse[]> {
  const aiRecipes = await aiGenerate(input);
  const saved = await Promise.all(
    aiRecipes.map((r) =>
      Recipe.create({
        ownerId: userId,
        source: 'ai',
        title: r.title,
        description: r.description,
        servings: r.servings,
        prepTimeMinutes: r.prepTimeMinutes,
        cookTimeMinutes: r.cookTimeMinutes,
        instructions: r.instructions,
        nutrition: r.nutrition,
        tags: r.tags,
        ingredients: persistIngredients(r.ingredients),
      }),
    ),
  );
  return saved.map(toRecipeResponse);
}

export async function scaleOwnedRecipe(
  recipeId: string,
  userId: string,
  targetServings: number,
): Promise<RecipeResponse> {
  const original = await Recipe.findOne({ _id: recipeId, ownerId: userId });
  if (!original) throw new AppError(404, 'NOT_FOUND', 'Recipe not found');
  const scaled = await aiScale(toAiShape(original), targetServings);
  const saved = await Recipe.create({
    ...scaled,
    ownerId: userId,
    source: 'ai',
    derivedFrom: original._id,
    ingredients: persistIngredients(scaled.ingredients),
  });
  return toRecipeResponse(saved);
}

export async function substituteInOwnedRecipe(
  recipeId: string,
  userId: string,
  swap: string,
  replacement: string,
): Promise<RecipeResponse> {
  const original = await Recipe.findOne({ _id: recipeId, ownerId: userId });
  if (!original) throw new AppError(404, 'NOT_FOUND', 'Recipe not found');
  const updated = await aiSubstitute(toAiShape(original), swap, replacement);
  const saved = await Recipe.create({
    ...updated,
    ownerId: userId,
    source: 'ai',
    derivedFrom: original._id,
    ingredients: persistIngredients(updated.ingredients),
  });
  return toRecipeResponse(saved);
}
