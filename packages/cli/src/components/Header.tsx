import { Box, Text } from 'ink';

interface HeaderProps {
  email?: string;
}

export function Header({ email }: HeaderProps) {
  const width = process.stdout.columns ?? 80;
  return (
    <Box flexDirection="column">
      <Box justifyContent="space-between" paddingX={1}>
        <Text bold color="green">🍳  AI Recipe Planner</Text>
        {email && (
          <Box>
            <Text color="green">◆ </Text>
            <Text color="cyan">{email}</Text>
          </Box>
        )}
      </Box>
      <Text color="green">{'─'.repeat(width)}</Text>
    </Box>
  );
}
