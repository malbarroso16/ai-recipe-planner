export interface UserResponse {
  id: string;
  email: string;
  dietaryPreferences: string[];
}

export interface AuthResult {
  user: UserResponse;
  token: string;
}

export interface IngredientResponse {
  name: string;
  normalizedName: string;
  quantity: number;
  unit: string;
}

export interface NutritionInfo {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface RecipeResponse {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  servings: number;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  ingredients: IngredientResponse[];
  instructions: string[];
  nutrition: NutritionInfo;
  tags: string[];
  source: 'ai' | 'user';
  derivedFrom: string | null;
  createdAt: string;
}

export interface MealPlanResponse {
  id: string;
  userId: string;
  recipeId: string | RecipeResponse;
  date: string;
  mealSlot: string;
  servingsOverride: number | null;
}

export interface FavoriteResponse {
  id: string;
  userId: string;
  recipeId: string | RecipeResponse;
  createdAt: string;
}

export interface GroceryItem {
  name: string;
  unit: string;
  total: number;
  day?: string;
  recipe?: string;
}
