import { Types } from 'mongoose';
import type { GroceryView } from '@recipe/shared';
import { MealPlan } from '../models/mealPlan.js';

export async function buildGroceryList(
  userId: string,
  from: Date,
  to: Date,
  view: GroceryView,
) {
  const groupId: Record<string, unknown> = {
    name: '$recipe.ingredients.normalizedName',
    unit: '$recipe.ingredients.canonicalUnit',
  };
  if (view === 'by-day') groupId.date = '$dateStr';
  if (view === 'by-recipe') groupId.recipe = '$recipe.title';

  return MealPlan.aggregate([
    { $match: { userId: new Types.ObjectId(userId), date: { $gte: from, $lte: to } } },
    {
      $lookup: {
        from: 'recipes',
        localField: 'recipeId',
        foreignField: '_id',
        as: 'recipe',
      },
    },
    { $unwind: '$recipe' },
    {
      $addFields: {
        factor: {
          $cond: [
            { $gt: ['$servingsOverride', 0] },
            { $divide: ['$servingsOverride', '$recipe.servings'] },
            1,
          ],
        },
        dateStr: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
      },
    },
    { $unwind: '$recipe.ingredients' },
    {
      $group: {
        _id: groupId,
        displayName: { $first: '$recipe.ingredients.name' },
        total: {
          $sum: { $multiply: ['$recipe.ingredients.quantity', '$factor'] },
        },
      },
    },
    {
      $project: {
        _id: 0,
        name: '$displayName',
        unit: '$_id.unit',
        total: { $round: ['$total', 2] },
        day: '$_id.date',
        recipe: '$_id.recipe',
      },
    },
    { $sort: { recipe: 1, day: 1, name: 1 } },
  ]);
}
