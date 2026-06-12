import { useState } from 'react';
import { Box, Text, useInput } from 'ink';
import { Select, TextInput, Spinner, StatusMessage } from '@inkjs/ui';
import { api } from '../apiClient.js';
import { RecipeCard } from '../components/RecipeCard.js';
import type { RecipeResponse } from '../types.js';

type AppState = 'form' | 'loading' | 'results';
type FormField = 'mode' | 'input' | 'diet' | 'maxPrep' | 'mealType' | 'count';

interface GenerateScreenProps {
  onBack: () => void;
  onViewRecipe: (id: string) => void;
  onUnauth: () => void;
}

interface FormData {
  mode: 'prompt' | 'pantry';
  input: string;
  diet: string;
  maxPrep: string;
  mealType: string;
  count: string;
}

const FIELD_STEPS: Record<FormField, string> = {
  mode:     '1 / 6  Choose mode',
  input:    '2 / 6  Describe request',
  diet:     '3 / 6  Dietary restrictions',
  maxPrep:  '4 / 6  Max prep time',
  mealType: '5 / 6  Meal type',
  count:    '6 / 6  Recipe count',
};

export function GenerateScreen({ onBack, onViewRecipe, onUnauth }: GenerateScreenProps) {
  const [appState, setAppState] = useState<AppState>('form');
  const [field, setField] = useState<FormField>('mode');
  const [form, setForm] = useState<FormData>({
    mode: 'prompt',
    input: '',
    diet: '',
    maxPrep: '',
    mealType: '',
    count: '3',
  });
  const [recipes, setRecipes] = useState<RecipeResponse[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [offset, setOffset] = useState(0);

  useInput((_inp, key) => {
    if (appState === 'form' && key.escape) onBack();
  });

  const handleModeSelect = (value: string) => {
    setForm((f) => ({ ...f, mode: value as 'prompt' | 'pantry' }));
    setError(null);
    setField('input');
  };

  const handleInputSubmit = (value: string) => {
    setForm((f) => ({ ...f, input: value }));
    setField('diet');
  };

  const handleDietSubmit = (value: string) => {
    setForm((f) => ({ ...f, diet: value }));
    setField('maxPrep');
  };

  const handleMaxPrepSubmit = (value: string) => {
    setForm((f) => ({ ...f, maxPrep: value }));
    setField('mealType');
  };

  const handleMealTypeSubmit = (value: string) => {
    setForm((f) => ({ ...f, mealType: value }));
    setField('count');
  };

  const handleCountSubmit = (value: string) => {
    const count = Math.min(Math.max(parseInt(value || '3', 10) || 3, 1), 5);
    setForm((f) => ({ ...f, count: String(count) }));

    const inputVal = form.input.trim();
    if (!inputVal) {
      setError(form.mode === 'prompt' ? 'Please enter a prompt' : 'Please enter pantry items');
      setField('input');
      return;
    }

    setAppState('loading');
    setError(null);

    const body: Record<string, unknown> = { count };
    if (form.mode === 'prompt') {
      body.prompt = inputVal;
    } else {
      body.pantry = inputVal.split(',').map((s) => s.trim()).filter(Boolean);
    }

    const filters: Record<string, unknown> = {};
    if (form.diet) filters.diet = form.diet.split(',').map((s) => s.trim()).filter(Boolean);
    if (form.maxPrep) {
      const n = parseInt(form.maxPrep, 10);
      if (!isNaN(n)) filters.maxPrepMinutes = n;
    }
    if (form.mealType) filters.mealType = form.mealType;
    if (Object.keys(filters).length > 0) body.filters = filters;

    api<{ recipes: RecipeResponse[] }>('POST', '/api/v1/recipes/generate', body)
      .then((result) => {
        setRecipes(result.recipes);
        setOffset(0);
        setAppState('results');
      })
      .catch((err: unknown) => {
        const msg = (err as Error).message;
        if (msg.includes('try `recipe login`')) { onUnauth(); return; }
        setError(msg);
        setAppState('form');
        setField('mode');
      });
  };

  if (appState === 'loading') {
    return (
      <Box flexDirection="column" paddingX={2} paddingY={1}>
        <Text bold color="cyan">Generate Recipes</Text>
        <Box marginTop={1}>
          <Spinner label="Asking Claude for recipes… (this usually takes 5–15 seconds)" />
        </Box>
      </Box>
    );
  }

  if (appState === 'results') {
    const PAGE = 4;
    const visible = recipes.slice(offset, offset + PAGE);
    const recipeOptions = visible.map((r) => ({
      label: `Open — ${r.title}`,
      value: r.id,
    }));

    const navOptions = [];
    if (offset > 0)
      navOptions.push({ label: `↑ Previous (${offset} above)`, value: '__prev__' });
    if (offset + PAGE < recipes.length)
      navOptions.push({ label: `↓ Next (${recipes.length - offset - PAGE} more)`, value: '__next__' });
    navOptions.push({ label: 'Generate again', value: '__again__' });
    navOptions.push({ label: '← Back to menu', value: '__back__' });

    return (
      <Box flexDirection="column" paddingX={2} paddingY={1}>
        <Box marginBottom={1} justifyContent="space-between">
          <Text bold color="cyan">Results</Text>
          <Text color="green">
            {recipes.length} recipe{recipes.length !== 1 ? 's' : ''} generated
          </Text>
        </Box>
        {visible.map((r) => (
          <RecipeCard
            key={r.id}
            title={r.title}
            servings={r.servings}
            prepTimeMinutes={r.prepTimeMinutes}
            cookTimeMinutes={r.cookTimeMinutes}
            description={r.description}
            tags={r.tags}
          />
        ))}
        <Select
          options={[...recipeOptions, ...navOptions]}
          onChange={(value) => {
            if (value === '__back__') onBack();
            else if (value === '__again__') {
              setForm({ mode: 'prompt', input: '', diet: '', maxPrep: '', mealType: '', count: '3' });
              setField('mode');
              setAppState('form');
            } else if (value === '__prev__') setOffset((o) => Math.max(0, o - PAGE));
            else if (value === '__next__') setOffset((o) => Math.min(recipes.length - 1, o + PAGE));
            else onViewRecipe(value);
          }}
        />
        <Box marginTop={1}>
          <Text dimColor>↑↓ move  ·  Enter select</Text>
        </Box>
      </Box>
    );
  }

  // Form state
  return (
    <Box flexDirection="column" paddingX={2} paddingY={1}>
      <Box
        flexDirection="column"
        borderStyle="round"
        borderColor="cyan"
        paddingX={2}
        paddingY={1}
      >
        <Box justifyContent="space-between" marginBottom={1}>
          <Text bold color="cyan">Generate Recipes</Text>
          <Text dimColor>{FIELD_STEPS[field]}</Text>
        </Box>

        {error && (
          <Box marginBottom={1}>
            <StatusMessage variant="error">{error}</StatusMessage>
          </Box>
        )}

        {field === 'mode' && (
          <Box flexDirection="column">
            <Text>Choose generation mode:</Text>
            <Select
              options={[
                { label: 'By prompt — describe what you want', value: 'prompt' },
                { label: 'By pantry — list ingredients you have', value: 'pantry' },
              ]}
              onChange={handleModeSelect}
            />
          </Box>
        )}

        {field === 'input' && form.mode === 'prompt' && (
          <Box flexDirection="column">
            <Text dimColor>Mode: prompt</Text>
            <Text>Describe what you want to cook:</Text>
            <TextInput placeholder="e.g. quick weeknight dinners" onSubmit={handleInputSubmit} />
          </Box>
        )}

        {field === 'input' && form.mode === 'pantry' && (
          <Box flexDirection="column">
            <Text dimColor>Mode: pantry items</Text>
            <Text>Ingredients you have (comma-separated):</Text>
            <TextInput placeholder="e.g. chicken, garlic, tomatoes" onSubmit={handleInputSubmit} />
          </Box>
        )}

        {field === 'diet' && (
          <Box flexDirection="column">
            <Text dimColor>
              {form.mode === 'prompt' ? `Prompt: "${form.input.slice(0, 30)}"` : 'Pantry mode'}
            </Text>
            <Text>Diet restrictions <Text dimColor>(comma-separated, Enter to skip):</Text></Text>
            <TextInput placeholder="e.g. gluten-free, dairy-free" onSubmit={handleDietSubmit} />
          </Box>
        )}

        {field === 'maxPrep' && (
          <Box flexDirection="column">
            <Text>Max prep time in minutes <Text dimColor>(Enter to skip):</Text></Text>
            <TextInput placeholder="e.g. 30" onSubmit={handleMaxPrepSubmit} />
          </Box>
        )}

        {field === 'mealType' && (
          <Box flexDirection="column">
            <Text>Meal type <Text dimColor>(Enter to skip):</Text></Text>
            <TextInput placeholder="e.g. dinner" onSubmit={handleMealTypeSubmit} />
          </Box>
        )}

        {field === 'count' && (
          <Box flexDirection="column">
            <Text>How many recipes to generate? <Text dimColor>(1–5, default 3):</Text></Text>
            <TextInput placeholder="3" onSubmit={handleCountSubmit} />
          </Box>
        )}
      </Box>
      <Box marginTop={1}>
        <Text dimColor>Esc / b  ·  back to menu</Text>
      </Box>
    </Box>
  );
}
