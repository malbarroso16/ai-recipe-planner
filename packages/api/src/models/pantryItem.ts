import { Schema, model, InferSchemaType, Types } from 'mongoose';
import { UNITS } from '@recipe/shared';

const pantryItemSchema = new Schema(
  {
    userId: { type: Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true },
    normalizedName: { type: String, required: true },
    quantity: { type: Number, required: true, min: 0 },
    unit: { type: String, enum: UNITS, required: true },
  },
  { timestamps: true },
);

export type PantryItemDoc = InferSchemaType<typeof pantryItemSchema>;
export const PantryItem = model('PantryItem', pantryItemSchema);
