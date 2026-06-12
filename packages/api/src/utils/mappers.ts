import type { UserResponse, RecipeResponse, IngredientResponse } from '../types/index.js';

export function toUserResponse(doc: any): UserResponse {
  return {
    id: String(doc._id),
    email: doc.email,
    dietaryPreferences: doc.dietaryPreferences ?? [],
  };
}

function toIngredientResponse(i: any): IngredientResponse {
  return {
    name: i.name,
    normalizedName: i.normalizedName,
    quantity: i.quantity,
    unit: i.unit,
  };
}

export function toRecipeResponse(doc: any): RecipeResponse {
  return {
    id: String(doc._id),
    ownerId: String(doc.ownerId),
    title: doc.title,
    description: doc.description ?? '',
    servings: doc.servings,
    prepTimeMinutes: doc.prepTimeMinutes,
    cookTimeMinutes: doc.cookTimeMinutes,
    ingredients: (doc.ingredients ?? []).map(toIngredientResponse),
    instructions: doc.instructions ?? [],
    nutrition: doc.nutrition ?? { calories: 0, protein: 0, carbs: 0, fat: 0 },
    tags: doc.tags ?? [],
    source: doc.source ?? 'ai',
    derivedFrom: doc.derivedFrom ? String(doc.derivedFrom) : null,
    createdAt: doc.createdAt instanceof Date
      ? doc.createdAt.toISOString()
      : String(doc.createdAt ?? ''),
  };
}
