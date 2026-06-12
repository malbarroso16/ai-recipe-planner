import { useState } from 'react';
import { Box, Text, useInput } from 'ink';
import { Select, ConfirmInput, Spinner, StatusMessage } from '@inkjs/ui';
import { useApi } from '../hooks/useApi.js';
import { clearToken } from '../config.js';
import type { UserResponse } from '../types.js';

interface SettingsScreenProps {
  onBack: () => void;
  onLogout: () => void;
  onUnauth: () => void;
}

export function SettingsScreen({ onBack, onLogout, onUnauth }: SettingsScreenProps) {
  const { data: user, loading, error: loadError } = useApi<UserResponse>(
    'GET',
    '/api/v1/auth/me',
  );
  const [showConfirm, setShowConfirm] = useState(false);

  useInput((_inp, key) => {
    if (!showConfirm && key.escape) onBack();
  });

  if (loading) {
    return (
      <Box paddingX={2} paddingY={1}>
        <Spinner label="Loading profile…" />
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

  const handleLogout = () => {
    clearToken();
    onLogout();
  };

  return (
    <Box flexDirection="column" paddingX={2} paddingY={1}>
      <Box marginBottom={1}>
        <Text bold color="cyan">Settings</Text>
      </Box>

      {user && (
        <Box
          flexDirection="column"
          borderStyle="round"
          borderColor="green"
          paddingX={2}
          paddingY={1}
          marginBottom={1}
        >
          <Box>
            <Text bold>Logged in as   </Text>
            <Text color="cyan">{user.email}</Text>
          </Box>
          {user.dietaryPreferences.length > 0 && (
            <Box>
              <Text bold>Dietary prefs  </Text>
              <Text dimColor>{user.dietaryPreferences.join(', ')}</Text>
            </Box>
          )}
        </Box>
      )}

      {!showConfirm && (
        <Select
          options={[
            { label: 'Log out',         value: 'logout' },
            { label: '← Back to menu', value: 'back' },
          ]}
          onChange={(value) => {
            if (value === 'back') onBack();
            else if (value === 'logout') setShowConfirm(true);
          }}
        />
      )}

      {showConfirm && (
        <Box flexDirection="column">
          <Text color="yellow">Log out and clear your saved token?</Text>
          <ConfirmInput
            onConfirm={handleLogout}
            onCancel={() => setShowConfirm(false)}
          />
        </Box>
      )}

      <Box marginTop={1}>
        <Text dimColor>Esc back</Text>
      </Box>
    </Box>
  );
}
