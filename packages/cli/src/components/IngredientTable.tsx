import { Box, Text } from 'ink';

interface Ingredient {
  quantity: number;
  unit: string;
  name: string;
}

interface IngredientTableProps {
  ingredients: Ingredient[];
}

export function IngredientTable({ ingredients }: IngredientTableProps) {
  return (
    <Box flexDirection="column">
      <Box>
        <Text bold color="cyan">{pad('Qty', 8)}</Text>
        <Text bold color="cyan">{pad('Unit', 12)}</Text>
        <Text bold color="cyan">Ingredient</Text>
      </Box>
      <Text dimColor>{'─'.repeat(42)}</Text>
      {ingredients.map((ing, i) => (
        <Box key={i}>
          <Text color="yellow">{pad(String(ing.quantity), 8)}</Text>
          <Text dimColor>{pad(ing.unit, 12)}</Text>
          <Text>{ing.name}</Text>
        </Box>
      ))}
    </Box>
  );
}

function pad(s: string, len: number) {
  return s.padEnd(len, ' ');
}
