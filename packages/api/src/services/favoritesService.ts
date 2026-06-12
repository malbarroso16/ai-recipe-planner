import { Favorite } from '../models/favorite.js';
import { Recipe } from '../models/recipe.js';
import { AppError } from '../utils/AppError.js';
import { toRecipeResponse } from '../utils/mappers.js';
import type { FavoriteResponse } from '../types/index.js';

export async function listFavorites(userId: string): Promise<FavoriteResponse[]> {
  const favs = await Favorite.find({ userId }).populate('recipeId');
  return favs.map((f) => ({
    id: String(f._id),
    userId: String(f.userId),
    recipeId: f.recipeId ? toRecipeResponse(f.recipeId as any) : String(f.recipeId),
    createdAt: (f as any).createdAt?.toISOString() ?? '',
  }));
}

export async function addFavorite(
  userId: string,
  recipeId: string,
): Promise<FavoriteResponse> {
  const recipe = await Recipe.findOne({ _id: recipeId, ownerId: userId });
  if (!recipe) throw new AppError(404, 'NOT_FOUND', 'Recipe not found');
  try {
    const fav = await Favorite.create({ userId, recipeId });
    return {
      id: String(fav._id),
      userId: String(fav.userId),
      recipeId: String(fav.recipeId),
      createdAt: (fav as any).createdAt?.toISOString() ?? '',
    };
  } catch {
    throw new AppError(409, 'ALREADY_FAVORITED', 'Recipe already in favorites');
  }
}

export async function removeFavorite(userId: string, recipeId: string): Promise<void> {
  await Favorite.deleteOne({ userId, recipeId });
}
