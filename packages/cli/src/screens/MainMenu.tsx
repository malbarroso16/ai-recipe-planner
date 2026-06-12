import { Box, Text, useApp, useInput } from 'ink';
import { Select } from '@inkjs/ui';

type NavigationTarget = 'generate' | 'favorites' | 'meal-planner' | 'groceries' | 'settings';

interface MainMenuProps {
  onNavigate: (screen: NavigationTarget) => void;
  onUnauth: () => void;
}

export function MainMenu({ onNavigate, onUnauth: _onUnauth }: MainMenuProps) {
  const { exit } = useApp();

  useInput((input) => {
    if (input === 'q') exit();
  });

  const handleSelect = (value: string) => {
    if (value === 'exit') {
      exit();
    } else {
      onNavigate(value as NavigationTarget);
    }
  };

  return (
    <Box flexDirection="column" paddingX={2} paddingY={1}>
      <Box
        flexDirection="column"
        borderStyle="round"
        borderColor="green"
        paddingX={2}
        paddingY={1}
      >
        <Box marginBottom={1}>
          <Text bold color="cyan">Navigate</Text>
        </Box>
        <Select
          options={[
            { label: 'Generate recipes', value: 'generate' },
            { label: 'My favorites',     value: 'favorites' },
            { label: 'Meal planner',     value: 'meal-planner' },
            { label: 'Grocery list',     value: 'groceries' },
            { label: 'Settings',         value: 'settings' },
            { label: 'Exit',             value: 'exit' },
          ]}
          onChange={handleSelect}
        />
      </Box>
      <Box marginTop={1}>
        <Text dimColor>↑↓ move  ·  Enter select  ·  q quit</Text>
      </Box>
    </Box>
  );
}
