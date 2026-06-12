import { useState } from 'react';
import { Box, Text, useInput } from 'ink';
import { Select, Spinner, StatusMessage } from '@inkjs/ui';
import { useApi } from '../hooks/useApi.js';
import type { FavoriteResponse, RecipeResponse } from '../types.js';

interface FavoritesScreenProps {
  onBack: () => void;
  onViewRecipe: (id: string) => void;
  onUnauth: () => void;
}

interface FavoritesResult {
  favorites: FavoriteResponse[];
}

export function FavoritesScreen({ onBack, onViewRecipe, onUnauth }: FavoritesScreenProps) {
  const { data, loading, error: loadError } = useApi<FavoritesResult>(
    'GET',
    '/api/v1/favorites',
  );
  const [offset, setOffset] = useState(0);

  useInput((_inp, key) => {
    if (key.escape) onBack();
  });

  if (loading) {
    return (
      <Box paddingX={2} paddingY={1}>
        <Spinner label="Loading favorites…" />
      </Box>
    );
  }
  if (loadError) {
    if (loadError.includes('try `recipe login`')) { onUnauth(); return null; }
    return (
      <Box paddingX={2} paddingY={1}>
        <StatusMessage variant="error">{loadError}</StatusMessage>
      </Box>
    );
  }

  const favorites = data?.favorites ?? [];

  if (favorites.length === 0) {
    return (
      <Box flexDirection="column" paddingX={2} paddingY={1}>
        <Box marginBottom={1}>
          <Text bold color="cyan">My Favorites</Text>
        </Box>
        <Text>You have no saved recipes yet.</Text>
        <Text dimColor>Generate some recipes and save the ones you like.</Text>
        <Box marginTop={1} />
        <Select
          options={[{ label: '← Back to menu', value: 'back' }]}
          onChange={() => onBack()}
        />
        <Box marginTop={1}>
          <Text dimColor>Esc back</Text>
        </Box>
      </Box>
    );
  }

  const PAGE = 8;
  const visible = favorites.slice(offset, offset + PAGE);

  const getRecipe = (fav: FavoriteResponse): RecipeResponse | null => {
    if (typeof fav.recipeId === 'object') return fav.recipeId as RecipeResponse;
    return null;
  };

  const itemOptions = visible.map((fav) => {
    const r = getRecipe(fav);
    const label = r
      ? `${r.title}  ${r.tags[0] ? '#' + r.tags[0] : ''}  ${r.prepTimeMinutes + r.cookTimeMinutes}min`
      : typeof fav.recipeId === 'string'
        ? fav.recipeId
        : '(recipe)';
    const id = typeof fav.recipeId === 'string' ? fav.recipeId : (fav.recipeId as RecipeResponse).id;
    return { label, value: `recipe:${id}` };
  });

  const navOptions: { label: string; value: string }[] = [];
  if (offset > 0)
    navOptions.push({ label: `↑ Previous (${offset} above)`, value: '__prev__' });
  if (offset + PAGE < favorites.length)
    navOptions.push({ label: `↓ Next (${favorites.length - offset - PAGE} below)`, value: '__next__' });
  navOptions.push({ label: '← Back to menu', value: 'back' });

  return (
    <Box flexDirection="column" paddingX={2} paddingY={1}>
      <Box marginBottom={1}>
        <Text bold color="cyan">My Favorites  </Text>
        <Text color="green">({favorites.length} saved)</Text>
      </Box>
      {favorites.length > PAGE && (
        <Text dimColor>
          Showing {offset + 1}–{Math.min(offset + PAGE, favorites.length)} of {favorites.length}
        </Text>
      )}
      <Box marginBottom={1} />

      <Select
        options={[...itemOptions, ...navOptions]}
        onChange={(value) => {
          if (value === 'back') onBack();
          else if (value === '__prev__') setOffset((o) => Math.max(0, o - PAGE));
          else if (value === '__next__') setOffset((o) => o + PAGE);
          else if (value.startsWith('recipe:')) onViewRecipe(value.slice(7));
        }}
      />
      <Box marginTop={1}>
        <Text dimColor>↑↓ move  ·  Enter open  ·  Esc back</Text>
      </Box>
    </Box>
  );
}
