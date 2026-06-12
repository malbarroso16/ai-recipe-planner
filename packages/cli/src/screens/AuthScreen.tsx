import { useState } from 'react';
import { Box, Text } from 'ink';
import { Select, TextInput, Spinner, StatusMessage } from '@inkjs/ui';
import { api } from '../apiClient.js';
import { setToken } from '../config.js';
import { PasswordInput } from '../components/PasswordInput.js';
import type { AuthResult } from '../types.js';

interface AuthScreenProps {
  onAuthSuccess: () => void;
}

type View =
  | 'choice'
  | 'login-email'
  | 'login-password'
  | 'register-email'
  | 'register-password'
  | 'loading';

function viewTitle(view: View): string {
  if (view === 'login-email' || view === 'login-password') return 'Sign In';
  if (view === 'register-email' || view === 'register-password') return 'Create Account';
  return 'Welcome';
}

export function AuthScreen({ onAuthSuccess }: AuthScreenProps) {
  const [view, setView] = useState<View>('choice');
  const [tempEmail, setTempEmail] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleChoice = (value: string) => {
    if (value === 'exit') process.exit(0);
    if (value === 'login') setView('login-email');
    if (value === 'register') setView('register-email');
  };

  const handleLoginEmail = (value: string) => {
    setTempEmail(value);
    setError(null);
    setView('login-password');
  };

  const handleLoginPasswordSubmit = (password: string) => {
    setView('loading');
    setError(null);
    api<AuthResult>('POST', '/api/v1/auth/login', { email: tempEmail, password })
      .then((result) => {
        setToken(result.token);
        onAuthSuccess();
      })
      .catch((err: unknown) => {
        setError((err as Error).message);
        setView('login-password');
      });
  };

  const handleRegisterEmail = (value: string) => {
    setTempEmail(value);
    setError(null);
    setView('register-password');
  };

  const handleRegisterPasswordSubmit = (password: string) => {
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    setView('loading');
    setError(null);
    api<AuthResult>('POST', '/api/v1/auth/register', { email: tempEmail, password })
      .then((result) => {
        setToken(result.token);
        onAuthSuccess();
      })
      .catch((err: unknown) => {
        setError((err as Error).message);
        setView('register-password');
      });
  };

  return (
    <Box flexDirection="column" paddingX={4} paddingY={2}>
      {/* Logo */}
      <Box borderStyle="double" borderColor="green" paddingX={4} paddingY={1} marginBottom={2}>
        <Text bold color="green">🍳  AI Recipe Planner</Text>
      </Box>

      {/* Form card */}
      <Box
        flexDirection="column"
        borderStyle="round"
        borderColor="cyan"
        paddingX={3}
        paddingY={1}
      >
        <Box marginBottom={1}>
          <Text bold color="cyan">{viewTitle(view)}</Text>
        </Box>

        {error && (
          <Box marginBottom={1}>
            <StatusMessage variant="error">{error}</StatusMessage>
          </Box>
        )}

        {view === 'choice' && (
          <Select
            options={[
              { label: 'Log in to existing account', value: 'login' },
              { label: 'Create a new account',       value: 'register' },
              { label: 'Exit',                       value: 'exit' },
            ]}
            onChange={handleChoice}
          />
        )}

        {view === 'login-email' && (
          <Box flexDirection="column">
            <Text>Email</Text>
            <TextInput placeholder="your@email.com" onSubmit={handleLoginEmail} />
          </Box>
        )}

        {view === 'login-password' && (
          <Box flexDirection="column">
            <Text dimColor>Email: {tempEmail}</Text>
            <Box marginTop={1}>
              <Text>Password  </Text>
              <PasswordInput onSubmit={handleLoginPasswordSubmit} />
            </Box>
          </Box>
        )}

        {view === 'register-email' && (
          <Box flexDirection="column">
            <Text>Email</Text>
            <TextInput placeholder="your@email.com" onSubmit={handleRegisterEmail} />
          </Box>
        )}

        {view === 'register-password' && (
          <Box flexDirection="column">
            <Text dimColor>Email: {tempEmail}</Text>
            <Box marginTop={1}>
              <Text>Password (min 8 chars)  </Text>
              <PasswordInput onSubmit={handleRegisterPasswordSubmit} />
            </Box>
          </Box>
        )}

        {view === 'loading' && <Spinner label="Please wait…" />}
      </Box>
    </Box>
  );
}
