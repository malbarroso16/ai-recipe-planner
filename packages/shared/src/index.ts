import { z } from 'zod';

/* ----- controlled vocabularies ----- */
export const UNITS = [
  'g', 'kg', 'ml', 'l', 'tsp', 'tbsp', 'cup',
  'piece', 'clove', 'pinch', 'slice', 'can',
] as const;
export const unitSchema = z.enum(UNITS);
export type Unit = z.infer<typeof unitSchema>;

export const MEAL_SLOTS = ['breakfast', 'lunch', 'dinner', 'snack'] as const;
export const mealSlotSchema = z.enum(MEAL_SLOTS);
export type MealSlot = z.infer<typeof mealSlotSchema>;

/* ----- the shape Claude must return (no database fields) ----- */
export const aiIngredientSchema = z.object({
  name: z.string().min(1),
  quantity: z.number().positive(),
  unit: unitSchema,
});

export const nutritionSchema = z.object({
  calories: z.number().nonnegative(),
  protein: z.number().nonnegative(),
  carbs: z.number().nonnegative(),
  fat: z.number().nonnegative(),
});

export const aiRecipeSchema = z.object({
  title: z.string().min(1),
  description: z.string(),
  servings: z.number().int().positive(),
  prepTimeMinutes: z.number().int().nonnegative(),
  cookTimeMinutes: z.number().int().nonnegative(),
  ingredients: z.array(aiIngredientSchema).min(1),
  instructions: z.array(z.string().min(1)).min(1),
  nutrition: nutritionSchema,
  tags: z.array(z.string()).default([]),
});
export type AiRecipe = z.infer<typeof aiRecipeSchema>;

export const aiRecipesResponseSchema = z.object({
  recipes: z.array(aiRecipeSchema).min(1),
});

/* ----- request bodies the API accepts ----- */
export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  dietaryPreferences: z.array(z.string()).optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const generateSchema = z
  .object({
    prompt: z.string().optional(),
    pantry: z.array(z.string()).optional(),
    filters: z
      .object({
        diet: z.array(z.string()).optional(),
        maxPrepMinutes: z.number().int().positive().optional(),
        mealType: z.string().optional(),
      })
      .optional(),
    count: z.number().int().min(1).max(5).default(3),
  })
  .refine((d) => !!d.prompt || (d.pantry?.length ?? 0) > 0, {
    message: 'Provide a prompt or at least one pantry item.',
  });

export const scaleSchema = z.object({ servings: z.number().int().positive() });
export const substituteSchema = z.object({
  swap: z.string().min(1),
  for: z.string().min(1),
});

export const favoriteSchema = z.object({ recipeId: z.string().min(1) });

export const mealPlanSchema = z.object({
  recipeId: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD'),
  mealSlot: mealSlotSchema,
  servingsOverride: z.number().int().positive().optional(),
});

/* ----- grocery types ----- */
export const GROCERY_VIEWS = ['combined', 'by-day', 'by-recipe'] as const;
export const groceryViewSchema = z.enum(GROCERY_VIEWS);
export type GroceryView = z.infer<typeof groceryViewSchema>;

export const groceryQuerySchema = z.object({
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD'),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD'),
  view: groceryViewSchema.default('combined'),
});
export type GroceryQuery = z.infer<typeof groceryQuerySchema>;
