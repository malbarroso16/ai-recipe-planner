import { Box, Text } from 'ink';

interface RecipeCardProps {
  title: string;
  servings: number;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  description: string;
  tags: string[];
}

export function RecipeCard({
  title,
  servings,
  prepTimeMinutes,
  cookTimeMinutes,
  description,
  tags,
}: RecipeCardProps) {
  const tagStr = tags.length > 0 ? `  #${tags.slice(0, 3).join(' #')}` : '';
  const desc = description.length > 80 ? description.slice(0, 80) + '…' : description;

  return (
    <Box flexDirection="column" borderStyle="round" borderColor="cyan" paddingX={1} marginBottom={1}>
      <Text bold color="cyan">{title}</Text>
      <Text color="green">
        Serves {servings} · Prep {prepTimeMinutes}m · Cook {cookTimeMinutes}m
        <Text dimColor>{tagStr}</Text>
      </Text>
      <Text dimColor>{desc}</Text>
    </Box>
  );
}
