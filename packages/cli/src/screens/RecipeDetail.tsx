import { useState } from 'react';
import { Box, Text, useInput } from 'ink';
import { Select, TextInput, Spinner, StatusMessage } from '@inkjs/ui';
import { useApi } from '../hooks/useApi.js';
import { api } from '../apiClient.js';
import { IngredientTable } from '../components/IngredientTable.js';
import type { RecipeResponse } from '../types.js';

type ActionState =
  | { kind: 'menu' }
  | { kind: 'scale-input' }
  | { kind: 'sub-swap' }
  | { kind: 'sub-with'; swap: string }
  | { kind: 'schedule-date' }
  | { kind: 'schedule-slot'; date: string }
  | { kind: 'action-loading'; label: string };

interface RecipeDetailProps {
  recipeId: string;
  onBack: () => void;
  onUnauth: () => void;
}

export function RecipeDetail({ recipeId, onBack, onUnauth }: RecipeDetailProps) {
  const { data: fetchedRecipe, loading, error: loadError } = useApi<RecipeResponse>(
    'GET',
    `/api/v1/recipes/${recipeId}`,
    undefined,
    [recipeId],
  );
  const [overrideRecipe, setOverrideRecipe] = useState<RecipeResponse | null>(null);
  const [scaledNote, setScaledNote] = useState<string | null>(null);
  const [action, setAction] = useState<ActionState>({ kind: 'menu' });
  const [actionError, setActionError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useInput((_inp, key) => {
    if (action.kind === 'menu' && key.escape) onBack();
    if (action.kind !== 'menu' && key.escape) setAction({ kind: 'menu' });
  });

  const recipe = overrideRecipe ?? fetchedRecipe;

  if (loading) {
    return (
      <Box paddingX={2} paddingY={1}>
        <Spinner label="Loading recipe…" />
      </Box>
    );
  }
  if (loadError) {
    return (
      <Box paddingX={2} paddingY={1} flexDirection="column">
        <StatusMessage variant="error">{loadError}</StatusMessage>
        <Text dimColor>Press Escape to go back.</Text>
      </Box>
    );
  }
  if (!recipe) return null;

  const handleUnauth = (msg: string) => {
    if (msg.includes('try `recipe login`')) onUnauth();
    else setActionError(msg);
  };

  const doSave = () => {
    setAction({ kind: 'action-loading', label: 'Saving to favorites…' });
    setActionError(null);
    api('POST', '/api/v1/favorites', { recipeId: recipe.id })
      .then(() => {
        setSuccessMsg('Saved to favorites!');
        setTimeout(() => setSuccessMsg(null), 1500);
        setAction({ kind: 'menu' });
      })
      .catch((err: unknown) => {
        handleUnauth((err as Error).message);
        setAction({ kind: 'menu' });
      });
  };

  const handleScaleSubmit = (value: string) => {
    const servings = parseInt(value, 10);
    if (isNaN(servings) || servings < 1) {
      setActionError('Enter a positive number of servings');
      return;
    }
    setAction({ kind: 'action-loading', label: `Scaling to ${servings} servings…` });
    setActionError(null);
    api<RecipeResponse>('POST', `/api/v1/recipes/${recipe.id}/scale`, { servings })
      .then((scaled) => {
        setOverrideRecipe(scaled);
        setScaledNote(`Scaled to ${servings} servings (from ${recipe.servings})`);
        setAction({ kind: 'menu' });
      })
      .catch((err: unknown) => {
        handleUnauth((err as Error).message);
        setAction({ kind: 'menu' });
      });
  };

  const handleSubSwapSubmit = (swap: string) => {
    setAction({ kind: 'sub-with', swap });
  };

  const handleSubWithSubmit = (forIngredient: string, swap: string) => {
    setAction({ kind: 'action-loading', label: `Substituting ${swap}…` });
    setActionError(null);
    api<RecipeResponse>('POST', `/api/v1/recipes/${recipe.id}/substitute`, {
      swap,
      for: forIngredient,
    })
      .then((updated) => {
        setOverrideRecipe(updated);
        setScaledNote(`Substituted: ${swap} → ${forIngredient}`);
        setAction({ kind: 'menu' });
      })
      .catch((err: unknown) => {
        handleUnauth((err as Error).message);
        setAction({ kind: 'menu' });
      });
  };

  const handleScheduleSlot = (slot: string, date: string) => {
    setAction({ kind: 'action-loading', label: 'Scheduling meal…' });
    setActionError(null);
    api('POST', '/api/v1/meal-plans', { recipeId: recipe.id, date, mealSlot: slot })
      .then(() => {
        setSuccessMsg(`Scheduled for ${date} — ${slot}!`);
        setTimeout(() => setSuccessMsg(null), 1500);
        setAction({ kind: 'menu' });
      })
      .catch((err: unknown) => {
        handleUnauth((err as Error).message);
        setAction({ kind: 'menu' });
      });
  };

  const menuOptions = [
    { label: scaledNote ? 'Save scaled recipe to favorites' : 'Save to favorites', value: 'save' },
    { label: 'Scale this recipe',          value: 'scale' },
    { label: 'Substitute an ingredient',   value: 'sub' },
    { label: 'Schedule this meal',         value: 'schedule' },
    { label: '← Back',                     value: 'back' },
  ];

  return (
    <Box flexDirection="column" paddingX={2} paddingY={1}>
      {/* Recipe header */}
      <Box
        flexDirection="column"
        borderStyle="round"
        borderColor="cyan"
        paddingX={2}
        paddingY={1}
        marginBottom={1}
      >
        {scaledNote && <Text color="yellow" italic>{scaledNote}</Text>}
        <Text bold color="cyan">{recipe.title}</Text>
        <Text dimColor>{recipe.description}</Text>
        <Text>
          <Text color="green">Serves {recipe.servings}</Text>
          <Text dimColor>  ·  Prep {recipe.prepTimeMinutes}m  ·  Cook {recipe.cookTimeMinutes}m</Text>
          {recipe.tags.length > 0 && <Text dimColor>  ·  #{recipe.tags.join(' #')}</Text>}
        </Text>
        <Text dimColor>
          Calories {recipe.nutrition.calories}  ·  Protein {recipe.nutrition.protein}g
          {' '}·  Carbs {recipe.nutrition.carbs}g  ·  Fat {recipe.nutrition.fat}g
        </Text>
      </Box>

      {/* Ingredients */}
      <Box
        flexDirection="column"
        borderStyle="single"
        borderColor="cyan"
        paddingX={1}
        marginBottom={1}
      >
        <Box marginBottom={1}>
          <Text bold color="cyan">Ingredients</Text>
        </Box>
        <IngredientTable ingredients={recipe.ingredients} />
      </Box>

      {/* Instructions */}
      <Box flexDirection="column" marginBottom={1}>
        <Text bold color="cyan">Instructions</Text>
        {recipe.instructions.map((step, i) => (
          <Box key={i} marginBottom={1}>
            <Text>
              <Text bold color="yellow">{i + 1}. </Text>
              {step}
            </Text>
          </Box>
        ))}
      </Box>

      {/* Status messages */}
      {successMsg && (
        <Box marginBottom={1}>
          <StatusMessage variant="success">{successMsg}</StatusMessage>
        </Box>
      )}
      {actionError && (
        <Box marginBottom={1}>
          <StatusMessage variant="error">{actionError}</StatusMessage>
        </Box>
      )}

      {/* Actions panel */}
      <Box
        flexDirection="column"
        borderStyle="single"
        borderColor="green"
        paddingX={2}
        paddingY={1}
      >
        <Box marginBottom={1}>
          <Text bold color="green">Actions</Text>
        </Box>

        {action.kind === 'menu' && (
          <Select
            options={menuOptions}
            onChange={(value) => {
              setActionError(null);
              if (value === 'back') onBack();
              else if (value === 'save') doSave();
              else if (value === 'scale') setAction({ kind: 'scale-input' });
              else if (value === 'sub') setAction({ kind: 'sub-swap' });
              else if (value === 'schedule') setAction({ kind: 'schedule-date' });
            }}
          />
        )}

        {action.kind === 'scale-input' && (
          <Box flexDirection="column">
            <Text bold>Scale to how many servings?</Text>
            <TextInput placeholder={String(recipe.servings)} onSubmit={handleScaleSubmit} />
            <Text dimColor>Esc cancel</Text>
          </Box>
        )}

        {action.kind === 'sub-swap' && (
          <Box flexDirection="column">
            <Text bold>Replace which ingredient?</Text>
            <TextInput placeholder="e.g. butter" onSubmit={handleSubSwapSubmit} />
            <Text dimColor>Esc cancel</Text>
          </Box>
        )}

        {action.kind === 'sub-with' && (
          <Box flexDirection="column">
            <Text bold>Replace &quot;{action.swap}&quot; with:</Text>
            <TextInput
              placeholder="e.g. olive oil"
              onSubmit={(v) => handleSubWithSubmit(v, action.swap)}
            />
            <Text dimColor>Esc cancel</Text>
          </Box>
        )}

        {action.kind === 'schedule-date' && (
          <Box flexDirection="column">
            <Text bold>Date to schedule (YYYY-MM-DD):</Text>
            <TextInput
              placeholder={new Date().toISOString().split('T')[0]}
              onSubmit={(date) => setAction({ kind: 'schedule-slot', date })}
            />
            <Text dimColor>Esc cancel</Text>
          </Box>
        )}

        {action.kind === 'schedule-slot' && (
          <Box flexDirection="column">
            <Text bold>Meal slot for {action.date}:</Text>
            <Select
              options={[
                { label: 'Breakfast', value: 'breakfast' },
                { label: 'Lunch',     value: 'lunch' },
                { label: 'Dinner',    value: 'dinner' },
                { label: 'Snack',     value: 'snack' },
              ]}
              onChange={(slot) => handleScheduleSlot(slot, action.date)}
            />
          </Box>
        )}

        {action.kind === 'action-loading' && <Spinner label={action.label} />}
      </Box>

      <Box marginTop={1}>
        <Text dimColor>Esc back</Text>
      </Box>
    </Box>
  );
}
