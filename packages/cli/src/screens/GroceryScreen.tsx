import { useState } from 'react';
import { Box, Text, useInput } from 'ink';
import { Select, TextInput, Spinner, StatusMessage } from '@inkjs/ui';
import { api } from '../apiClient.js';
import { GroceryTable } from '../components/GroceryTable.js';
import type { GroceryItem } from '../types.js';

type AppState = 'form' | 'date-from' | 'date-to' | 'loading' | 'list';

interface GroceryScreenProps {
  onBack: () => void;
  onUnauth: () => void;
}

export function GroceryScreen({ onBack, onUnauth }: GroceryScreenProps) {
  const [appState, setAppState] = useState<AppState>('date-from');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [view, setView] = useState<'combined' | 'by-day' | 'by-recipe'>('combined');
  const [items, setItems] = useState<GroceryItem[]>([]);
  const [totalRecipes, setTotalRecipes] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useInput((_inp, key) => {
    if (key.escape) onBack();
  });

  const todayStr = new Date().toISOString().split('T')[0];
  const nextWeekStr = (() => {
    const d = new Date();
    d.setDate(d.getDate() + 6);
    return d.toISOString().split('T')[0];
  })();

  const fetchList = (from: string, to: string, viewMode: 'combined' | 'by-day' | 'by-recipe') => {
    setAppState('loading');
    setError(null);
    api<{ view: string; items: GroceryItem[] }>(
      'GET',
      `/api/v1/groceries?from=${from}&to=${to}&view=${viewMode}`,
    )
      .then((result) => {
        setItems(result.items);
        const recipes = new Set(result.items.map((i) => i.recipe).filter(Boolean));
        setTotalRecipes(recipes.size);
        setAppState('list');
      })
      .catch((err: unknown) => {
        const msg = (err as Error).message;
        if (msg.includes('try `recipe login`')) { onUnauth(); return; }
        setError(msg);
        setAppState('date-from');
      });
  };

  const handleFromSubmit = (value: string) => {
    setFromDate(value || todayStr);
    setAppState('date-to');
  };

  const handleToSubmit = (value: string) => {
    const to = value || nextWeekStr;
    setToDate(to);
    fetchList(fromDate || todayStr, to, view);
  };

  const handleViewChange = (newView: string) => {
    const v = newView as 'combined' | 'by-day' | 'by-recipe';
    setView(v);
    fetchList(fromDate, toDate, v);
  };

  if (appState === 'date-from') {
    return (
      <Box flexDirection="column" paddingX={2} paddingY={1}>
        <Box marginBottom={1}>
          <Text bold color="cyan">Grocery List</Text>
        </Box>
        {error && (
          <Box marginBottom={1}>
            <StatusMessage variant="error">{error}</StatusMessage>
          </Box>
        )}
        <Text>
          Start date  <Text dimColor>(YYYY-MM-DD, Enter for today)</Text>
        </Text>
        <TextInput placeholder={todayStr} onSubmit={handleFromSubmit} />
        <Box marginTop={1}>
          <Text dimColor>Esc back</Text>
        </Box>
      </Box>
    );
  }

  if (appState === 'date-to') {
    return (
      <Box flexDirection="column" paddingX={2} paddingY={1}>
        <Box marginBottom={1}>
          <Text bold color="cyan">Grocery List</Text>
        </Box>
        <Text dimColor>From: {fromDate}</Text>
        <Box marginTop={1} />
        <Text>
          End date  <Text dimColor>(YYYY-MM-DD, Enter for +6 days)</Text>
        </Text>
        <TextInput placeholder={nextWeekStr} onSubmit={handleToSubmit} />
        <Box marginTop={1}>
          <Text dimColor>Esc back</Text>
        </Box>
      </Box>
    );
  }

  if (appState === 'loading') {
    return (
      <Box paddingX={2} paddingY={1}>
        <Spinner label="Building grocery list…" />
      </Box>
    );
  }

  // list state
  return (
    <Box flexDirection="column" paddingX={2} paddingY={1}>
      <Box marginBottom={1} justifyContent="space-between">
        <Text bold color="cyan">Grocery List</Text>
        <Text dimColor>{fromDate} – {toDate}</Text>
      </Box>

      <Box marginBottom={1}>
        <Text dimColor>View:  </Text>
        <Select
          options={[
            { label: 'Combined',   value: 'combined' },
            { label: 'By day',     value: 'by-day' },
            { label: 'By recipe',  value: 'by-recipe' },
          ]}
          onChange={handleViewChange}
        />
      </Box>

      {items.length === 0 ? (
        <Box flexDirection="column">
          <Text>No meals scheduled for this period.</Text>
          <Text dimColor>Add meals in the Meal Planner first.</Text>
        </Box>
      ) : (
        <>
          <GroceryTable items={items} view={view} />
          <Box marginTop={1}>
            <Text dimColor>
              {items.length} item{items.length !== 1 ? 's' : ''} across {totalRecipes} recipe{totalRecipes !== 1 ? 's' : ''}
            </Text>
          </Box>
        </>
      )}

      <Box marginTop={1} />
      <Select
        options={[
          { label: 'Change dates', value: 'regen' },
          { label: '← Back',      value: 'back' },
        ]}
        onChange={(value) => {
          if (value === 'back') onBack();
          else {
            setFromDate('');
            setToDate('');
            setAppState('date-from');
          }
        }}
      />
      <Box marginTop={1}>
        <Text dimColor>Esc back</Text>
      </Box>
    </Box>
  );
}
