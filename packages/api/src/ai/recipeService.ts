import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';
import {
  aiRecipesResponseSchema,
  type AiRecipe,
} from '@recipe/shared';
import { anthropic } from './client.js';
import { env } from '../env.js';
import { AppError } from '../utils/AppError.js';

// FIX #5: Use Zod 4's built-in toJSONSchema instead of zod-to-json-schema.
// This produces an inline {type:'object',...} schema that Claude's tool input_schema requires,
// rather than a $ref-based schema that would silently fail validation.
const recipesJsonSchema = z.toJSONSchema(aiRecipesResponseSchema);

const TOOL: Anthropic.Tool = {
  name: 'emit_recipes',
  description: 'Return the generated recipes in the required structure.',
  input_schema: recipesJsonSchema as Anthropic.Tool['input_schema'],
};

async function callClaude<T>(
  systemPrompt: string,
  userPrompt: string,
  schema: z.ZodType<T>,
): Promise<T> {
  async function attempt(extraNote?: string): Promise<T> {
    const message = await anthropic.messages.create({
      model: env.CLAUDE_MODEL,
      max_tokens: 4096,
      system: systemPrompt,
      tools: [TOOL],
      tool_choice: { type: 'tool', name: 'emit_recipes' },
      messages: [{ role: 'user', content: extraNote ? `${userPrompt}\n\n${extraNote}` : userPrompt }],
    });

    const toolUse = message.content.find((block) => block.type === 'tool_use');
    if (!toolUse || toolUse.type !== 'tool_use') {
      throw new AppError(502, 'AI_NO_TOOL', 'Model did not return structured output');
    }
    return schema.parse(toolUse.input);
  }

  try {
    return await attempt();
  } catch (err) {
    if (err instanceof z.ZodError) {
      const note = `Your previous output failed validation: ${JSON.stringify(err.issues)}. Fix it and call the tool again.`;
      try {
        return await attempt(note);
      } catch {
        throw new AppError(502, 'AI_INVALID_OUTPUT', 'AI returned data we could not validate');
      }
    }
    throw err;
  }
}

const SYSTEM = `You are a culinary assistant. Always respond by calling the emit_recipes tool.
Every ingredient unit MUST be one of: g, kg, ml, l, tsp, tbsp, cup, piece, clove, pinch, slice, can.
Provide realistic nutrition estimates. Keep instructions concise and ordered.`;

export interface GenerateInput {
  prompt?: string;
  pantry?: string[];
  filters?: { diet?: string[]; maxPrepMinutes?: number; mealType?: string };
  count: number;
}

export async function generateRecipes(input: GenerateInput): Promise<AiRecipe[]> {
  const parts: string[] = [`Generate ${input.count} distinct recipe(s).`];
  if (input.prompt) parts.push(`Request: ${input.prompt}`);
  if (input.pantry?.length) parts.push(`Use mainly these pantry items: ${input.pantry.join(', ')}.`);
  if (input.filters?.diet?.length) parts.push(`Dietary restrictions: ${input.filters.diet.join(', ')}.`);
  if (input.filters?.maxPrepMinutes) parts.push(`Max prep time: ${input.filters.maxPrepMinutes} minutes.`);
  if (input.filters?.mealType) parts.push(`Meal type: ${input.filters.mealType}.`);

  const result = await callClaude(SYSTEM, parts.join('\n'), aiRecipesResponseSchema);
  return result.recipes;
}

export async function scaleRecipe(recipe: AiRecipe, targetServings: number): Promise<AiRecipe> {
  const userPrompt = `Rescale this recipe to ${targetServings} servings, recalculating every ingredient quantity. Keep the same units.\n\n${JSON.stringify(recipe)}`;
  const result = await callClaude(SYSTEM, userPrompt, aiRecipesResponseSchema);
  return result.recipes[0];
}

export async function substituteIngredient(
  recipe: AiRecipe,
  swap: string,
  replacement: string,
): Promise<AiRecipe> {
  const userPrompt = `In this recipe, replace "${swap}" with "${replacement}". Update the ingredient list, quantities, and any affected steps.\n\n${JSON.stringify(recipe)}`;
  const result = await callClaude(SYSTEM, userPrompt, aiRecipesResponseSchema);
  return result.recipes[0];
}
