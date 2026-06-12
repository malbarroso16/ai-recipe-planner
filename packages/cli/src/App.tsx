import { useState, useEffect } from 'react';
import { Box } from 'ink';
import { getToken, clearToken } from './config.js';
import { api } from './apiClient.js';
import { Header } from './components/Header.js';
import { AuthScreen } from './screens/AuthScreen.js';
import { MainMenu } from './screens/MainMenu.js';
import { GenerateScreen } from './screens/GenerateScreen.js';
import { RecipeDetail } from './screens/RecipeDetail.js';
import { FavoritesScreen } from './screens/FavoritesScreen.js';
import { MealPlannerScreen } from './screens/MealPlannerScreen.js';
import { GroceryScreen } from './screens/GroceryScreen.js';
import { SettingsScreen } from './screens/SettingsScreen.js';
import type { UserResponse } from './types.js';

type Screen =
  | 'auth'
  | 'menu'
  | 'generate'
  | 'recipe-detail'
  | 'favorites'
  | 'meal-planner'
  | 'groceries'
  | 'settings';

export function App() {
  const [screen, setScreen] = useState<Screen>(() => (getToken() ? 'menu' : 'auth'));
  const [selectedRecipeId, setSelectedRecipeId] = useState<string>('');
  const [prevScreen, setPrevScreen] = useState<Screen>('menu');
  const [email, setEmail] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (screen !== 'auth') {
      api<UserResponse>('GET', '/api/v1/auth/me')
        .then((user) => setEmail(user.email))
        .catch(() => {});
    }
  // re-run when screen changes so email updates after login
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen]);

  const goTo = (next: Screen, recipeId?: string) => {
    setPrevScreen(screen);
    if (recipeId !== undefined) setSelectedRecipeId(recipeId);
    setScreen(next);
  };

  const handleUnauth = () => {
    clearToken();
    setEmail(undefined);
    setScreen('auth');
  };

  if (screen === 'auth') {
    return <AuthScreen onAuthSuccess={() => setScreen('menu')} />;
  }

  return (
    <Box flexDirection="column">
      <Header email={email} />
      {screen === 'generate' && (
        <GenerateScreen
          onBack={() => setScreen('menu')}
          onViewRecipe={(id) => goTo('recipe-detail', id)}
          onUnauth={handleUnauth}
        />
      )}
      {screen === 'recipe-detail' && (
        <RecipeDetail
          recipeId={selectedRecipeId}
          onBack={() => setScreen(prevScreen)}
          onUnauth={handleUnauth}
        />
      )}
      {screen === 'favorites' && (
        <FavoritesScreen
          onBack={() => setScreen('menu')}
          onViewRecipe={(id) => goTo('recipe-detail', id)}
          onUnauth={handleUnauth}
        />
      )}
      {screen === 'meal-planner' && (
        <MealPlannerScreen
          onBack={() => setScreen('menu')}
          onViewRecipe={(id) => goTo('recipe-detail', id)}
          onUnauth={handleUnauth}
        />
      )}
      {screen === 'groceries' && (
        <GroceryScreen onBack={() => setScreen('menu')} onUnauth={handleUnauth} />
      )}
      {screen === 'settings' && (
        <SettingsScreen
          onBack={() => setScreen('menu')}
          onLogout={() => setScreen('auth')}
          onUnauth={handleUnauth}
        />
      )}
      {screen === 'menu' && (
        <MainMenu onNavigate={(to) => goTo(to as Screen)} onUnauth={handleUnauth} />
      )}
    </Box>
  );
}
