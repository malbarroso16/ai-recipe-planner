import { Box, Text } from 'ink';
import type { GroceryItem } from '../types.js';

interface GroceryTableProps {
  items: GroceryItem[];
  view: 'combined' | 'by-day' | 'by-recipe';
}

export function GroceryTable({ items, view }: GroceryTableProps) {
  return (
    <Box flexDirection="column">
      <Box>
        {view === 'by-day'    && <Text bold color="cyan">{pad('Day', 14)}</Text>}
        {view === 'by-recipe' && <Text bold color="cyan">{pad('Recipe', 24)}</Text>}
        <Text bold color="cyan">{pad('Ingredient', 24)}</Text>
        <Text bold color="cyan">{pad('Qty', 8)}</Text>
        <Text bold color="cyan">Unit</Text>
      </Box>
      <Text dimColor>{'─'.repeat(view === 'combined' ? 40 : 58)}</Text>
      {items.map((item, i) => (
        <Box key={i}>
          {view === 'by-day' && (
            <Text dimColor>{pad((item.day ?? '—').slice(0, 12), 14)}</Text>
          )}
          {view === 'by-recipe' && (
            <Text dimColor>{pad((item.recipe ?? '—').slice(0, 22), 24)}</Text>
          )}
          <Text>{pad(item.name.slice(0, 22), 24)}</Text>
          <Text color="yellow">{pad(String(item.total), 8)}</Text>
          <Text dimColor>{item.unit}</Text>
        </Box>
      ))}
    </Box>
  );
}

function pad(s: string, len: number) {
  return s.padEnd(len, ' ');
}
