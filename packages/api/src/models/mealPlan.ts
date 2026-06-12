import { Schema, model, InferSchemaType, Types } from 'mongoose';
import { MEAL_SLOTS } from '@recipe/shared';

const mealPlanSchema = new Schema(
  {
    userId: { type: Types.ObjectId, ref: 'User', required: true },
    recipeId: { type: Types.ObjectId, ref: 'Recipe', required: true },
    date: { type: Date, required: true },
    mealSlot: { type: String, enum: MEAL_SLOTS, required: true },
    servingsOverride: { type: Number, default: null, min: 1 },
  },
  { timestamps: true },
);

mealPlanSchema.index({ userId: 1, date: 1 });

export type MealPlanDoc = InferSchemaType<typeof mealPlanSchema>;
export const MealPlan = model('MealPlan', mealPlanSchema);
