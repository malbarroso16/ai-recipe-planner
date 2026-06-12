import { MealPlan } from '../models/mealPlan.js';
import { Recipe } from '../models/recipe.js';
import { AppError } from '../utils/AppError.js';
import { toRecipeResponse } from '../utils/mappers.js';
import type { MealSlot } from '@recipe/shared';
import type { MealPlanResponse } from '../types/index.js';

export interface ScheduleInput {
  recipeId: string;
  date: string;
  mealSlot: MealSlot;
  servingsOverride?: number;
}

function docToResponse(p: any): MealPlanResponse {
  return {
    id: String(p._id),
    userId: String(p.userId),
    recipeId: p.recipeId && typeof p.recipeId === 'object' && p.recipeId._id
      ? toRecipeResponse(p.recipeId)
      : String(p.recipeId),
    date: (p.date as Date).toISOString(),
    mealSlot: p.mealSlot,
    servingsOverride: p.servingsOverride ?? null,
  };
}

export async function listMealPlans(
  userId: string,
  from?: string,
  to?: string,
): Promise<MealPlanResponse[]> {
  const filter: Record<string, unknown> = { userId };
  if (from && to) filter.date = { $gte: new Date(from), $lte: new Date(to) };
  const plans = await MealPlan.find(filter).sort({ date: 1 }).populate('recipeId');
  return plans.map(docToResponse);
}

export async function scheduleMeal(
  userId: string,
  input: ScheduleInput,
): Promise<MealPlanResponse> {
  const recipe = await Recipe.findOne({ _id: input.recipeId, ownerId: userId });
  if (!recipe) throw new AppError(404, 'NOT_FOUND', 'Recipe not found');
  const plan = await MealPlan.create({
    userId,
    recipeId: input.recipeId,
    date: new Date(input.date),
    mealSlot: input.mealSlot,
    servingsOverride: input.servingsOverride ?? null,
  });
  return docToResponse(plan);
}

export async function removeMealPlan(userId: string, planId: string): Promise<void> {
  await MealPlan.deleteOne({ _id: planId, userId });
}
