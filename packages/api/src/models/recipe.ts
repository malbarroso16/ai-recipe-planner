import { Schema, model, InferSchemaType, Types } from 'mongoose';
import { UNITS } from '@recipe/shared';

const ingredientSchema = new Schema(
  {
    name: { type: String, required: true },
    normalizedName: { type: String, required: true },
    quantity: { type: Number, required: true, min: 0 },
    unit: { type: String, required: true, enum: UNITS },
    canonicalUnit: { type: String, required: true, enum: UNITS },
  },
  { _id: false },
);

const recipeSchema = new Schema(
  {
    ownerId: { type: Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    servings: { type: Number, required: true, min: 1 },
    prepTimeMinutes: { type: Number, required: true, min: 0 },
    cookTimeMinutes: { type: Number, required: true, min: 0 },
    ingredients: { type: [ingredientSchema], required: true },
    instructions: { type: [String], required: true },
    nutrition: {
      calories: Number,
      protein: Number,
      carbs: Number,
      fat: Number,
    },
    tags: { type: [String], default: [] },
    source: { type: String, enum: ['ai', 'user'], default: 'ai' },
    derivedFrom: { type: Types.ObjectId, ref: 'Recipe', default: null },
  },
  { timestamps: true },
);

export type RecipeDoc = InferSchemaType<typeof recipeSchema>;
export const Recipe = model('Recipe', recipeSchema);
