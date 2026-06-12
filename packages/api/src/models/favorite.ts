import { Schema, model, InferSchemaType, Types } from 'mongoose';

const favoriteSchema = new Schema(
  {
    userId: { type: Types.ObjectId, ref: 'User', required: true },
    recipeId: { type: Types.ObjectId, ref: 'Recipe', required: true },
  },
  { timestamps: true },
);

favoriteSchema.index({ userId: 1, recipeId: 1 }, { unique: true });

export type FavoriteDoc = InferSchemaType<typeof favoriteSchema>;
export const Favorite = model('Favorite', favoriteSchema);
