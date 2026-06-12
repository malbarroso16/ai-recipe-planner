import { useState, useEffect } from 'react';
import { Box, Text, useInput } from 'ink';
import { Select, TextInput, Spinner, StatusMessage } from '@inkjs/ui';
import { api } from '../apiClient.js';
import { WeeklyCalendar } from '../components/WeeklyCalendar.js';
import type { DayEntry } from '../components/WeeklyCalendar.js';
import type { MealPlanResponse, FavoriteResponse, RecipeResponse } from '../types.js';

type AppState = 'week-view' | 'loading' | 'add-meal-recipe' | 'add-meal-date' | 'add-meal-slot' | 'removing';

interface MealPlannerScreenProps {
  onBack: () => void;
  onViewRecipe: (id: string) => void;
  onUnauth: () => void;
}

function formatDate(d: Date) {
  return d.toISOString().split('T')[0];
}

function getWeekBounds(base: Date) {
  const day = base.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  const monday = new Date(base);
  monday.setDate(base.getDate() + diff);
  monday.setHours(0, 0, 0, 0);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  return { monday, sunday };
}

function buildDays(monday: Date, mealPlans: MealPlanResponse[]): DayEntry[] {
  const days: DayEntry[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const dateStr = formatDate(d);
    const label = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    const meals = mealPlans
      .filter((mp) => mp.date.startsWith(dateStr))
      .map((mp) => {
        const recipeObj = typeof mp.recipeId === 'object' ? (mp.recipeId as RecipeResponse) : null;
        return {
          slot: mp.mealSlot,
          recipeTitle: recipeObj?.title ?? 'Recipe',
          mealPlanId: mp.id,
          recipeId: recipeObj?.id ?? (typeof mp.recipeId === 'string' ? mp.recipeId : ''),
        };
      });
    days.push({ date: dateStr, label, meals });
  }
  return days;
}

export function MealPlannerScreen({ onBack, onViewRecipe: _onViewRecipe, onUnauth }: MealPlannerScreenProps) {
  const [appState, setAppState] = useState<AppState>('loading');
  const [weekBase, setWeekBase] = useState(() => new Date());
  const [mealPlans, setMealPlans] = useState<MealPlanResponse[]>([]);
  const [favorites, setFavorites] = useState<FavoriteResponse[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [selectedFavRecipeId, setSelectedFavRecipeId] = useState('');
  const [addMealDate, setAddMealDate] = useState('');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const { monday, sunday } = getWeekBounds(weekBase);

  const loadWeek = (base: Date) => {
    const { monday: mon, sunday: sun } = getWeekBounds(base);
    setAppState('loading');
    setError(null);
    api<{ mealPlans: MealPlanResponse[] }>(
      'GET',
      `/api/v1/meal-plans?from=${formatDate(mon)}&to=${formatDate(sun)}`,
    )
      .then((result) => {
        setMealPlans(result.mealPlans);
        setAppState('week-view');
      })
      .catch((err: unknown) => {
        const msg = (err as Error).message;
        if (msg.includes('try `recipe login`')) { onUnauth(); return; }
        setError(msg);
        setAppState('week-view');
      });
  };

  const loadFavorites = () => {
    api<{ favorites: FavoriteResponse[] }>('GET', '/api/v1/favorites')
      .then((result) => setFavorites(result.favorites))
      .catch(() => {});
  };

  useEffect(() => {
    loadWeek(weekBase);
    loadFavorites();
  // intentional: load once on mount
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useInput((_inp, key) => {
    if (appState === 'week-view' && key.escape) onBack();
    if (['add-meal-recipe', 'add-meal-date', 'add-meal-slot'].includes(appState) && key.escape) {
      setAppState('week-view');
    }
  });

  const days = buildDays(monday, mealPlans);
  const weekLabel = `${monday.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${sunday.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;

  const prevWeek = () => {
    const b = new Date(weekBase);
    b.setDate(b.getDate() - 7);
    setWeekBase(b);
    loadWeek(b);
  };

  const nextWeek = () => {
    const b = new Date(weekBase);
    b.setDate(b.getDate() + 7);
    setWeekBase(b);
    loadWeek(b);
  };

  const handleSchedule = (slot: string) => {
    setAppState('loading');
    api('POST', '/api/v1/meal-plans', {
      recipeId: selectedFavRecipeId,
      date: addMealDate,
      mealSlot: slot,
    })
      .then(() => {
        setSuccessMsg(`Scheduled for ${addMealDate} — ${slot}!`);
        setTimeout(() => setSuccessMsg(null), 1500);
        loadWeek(weekBase);
      })
      .catch((err: unknown) => {
        const msg = (err as Error).message;
        if (msg.includes('try `recipe login`')) { onUnauth(); return; }
        setError(msg);
        setAppState('week-view');
      });
  };

  if (appState === 'loading') {
    return (
      <Box paddingX={2} paddingY={1}>
        <Spinner label="Loading meal plan…" />
      </Box>
    );
  }

  if (appState === 'add-meal-recipe') {
    const favOptions = favorites.map((fav) => {
      const r = typeof fav.recipeId === 'object' ? (fav.recipeId as RecipeResponse) : null;
      const id = r?.id ?? (typeof fav.recipeId === 'string' ? fav.recipeId : '');
      return { label: r?.title ?? id, value: id };
    });

    if (favOptions.length === 0) {
      return (
        <Box flexDirection="column" paddingX={2} paddingY={1}>
          <Text bold color="cyan">Add Meal  </Text>
          <Text dimColor>No favorites yet. Save some recipes first.</Text>
          <Box marginTop={1} />
          <Select
            options={[{ label: '← Back', value: 'back' }]}
            onChange={() => setAppState('week-view')}
          />
        </Box>
      );
    }

    return (
      <Box flexDirection="column" paddingX={2} paddingY={1}>
        <Box marginBottom={1}>
          <Text bold color="cyan">Add Meal  </Text>
          <Text dimColor>Choose recipe</Text>
        </Box>
        <Select
          options={favOptions}
          onChange={(id) => {
            setSelectedFavRecipeId(id);
            setAddMealDate(formatDate(monday));
            setAppState('add-meal-date');
          }}
        />
        <Box marginTop={1}>
          <Text dimColor>Esc cancel</Text>
        </Box>
      </Box>
    );
  }

  if (appState === 'add-meal-date') {
    return (
      <Box flexDirection="column" paddingX={2} paddingY={1}>
        <Box marginBottom={1}>
          <Text bold color="cyan">Add Meal  </Text>
          <Text dimColor>Date (YYYY-MM-DD)</Text>
        </Box>
        <TextInput
          placeholder={formatDate(monday)}
          onSubmit={(date) => {
            setAddMealDate(date || formatDate(monday));
            setAppState('add-meal-slot');
          }}
        />
        <Box marginTop={1}>
          <Text dimColor>Esc cancel</Text>
        </Box>
      </Box>
    );
  }

  if (appState === 'add-meal-slot') {
    return (
      <Box flexDirection="column" paddingX={2} paddingY={1}>
        <Box marginBottom={1}>
          <Text bold color="cyan">Add Meal  </Text>
          <Text dimColor>Meal slot for {addMealDate}</Text>
        </Box>
        <Select
          options={[
            { label: 'Breakfast', value: 'breakfast' },
            { label: 'Lunch',     value: 'lunch' },
            { label: 'Dinner',    value: 'dinner' },
            { label: 'Snack',     value: 'snack' },
          ]}
          onChange={handleSchedule}
        />
        <Box marginTop={1}>
          <Text dimColor>Esc cancel</Text>
        </Box>
      </Box>
    );
  }

  // week-view
  return (
    <Box flexDirection="column" paddingX={2} paddingY={1}>
      <Box marginBottom={1} justifyContent="space-between">
        <Text bold color="cyan">Meal Planner</Text>
        <Text color="green">{weekLabel}</Text>
      </Box>

      {successMsg && (
        <Box marginBottom={1}>
          <StatusMessage variant="success">{successMsg}</StatusMessage>
        </Box>
      )}
      {error && (
        <Box marginBottom={1}>
          <StatusMessage variant="error">{error}</StatusMessage>
        </Box>
      )}

      <WeeklyCalendar days={days} />
      <Box marginTop={1} />

      <Select
        options={[
          { label: '← Previous week', value: 'prev' },
          { label: 'Next week →',     value: 'next' },
          { label: '+ Add meal',       value: 'add' },
          { label: '← Back to menu',  value: 'back' },
        ]}
        onChange={(value) => {
          if (value === 'back') onBack();
          else if (value === 'prev') prevWeek();
          else if (value === 'next') nextWeek();
          else if (value === 'add') setAppState('add-meal-recipe');
        }}
      />
      <Box marginTop={1}>
        <Text dimColor>↑↓ move  ·  Enter select  ·  Esc back</Text>
      </Box>
    </Box>
  );
}
