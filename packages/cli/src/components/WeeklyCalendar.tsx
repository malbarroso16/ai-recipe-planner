import { Box, Text } from 'ink';

export interface MealEntry {
  slot: string;
  recipeTitle: string;
  mealPlanId: string;
  recipeId: string;
}

export interface DayEntry {
  date: string;
  label: string;
  meals: MealEntry[];
}

interface WeeklyCalendarProps {
  days: DayEntry[];
}

const SLOTS = ['breakfast', 'lunch', 'dinner', 'snack'] as const;

export function WeeklyCalendar({ days }: WeeklyCalendarProps) {
  return (
    <Box flexDirection="column">
      {days.map((day) => {
        const hasMeals = day.meals.length > 0;
        return (
          <Box
            key={day.date}
            flexDirection="column"
            borderStyle="single"
            borderColor={hasMeals ? 'cyan' : 'gray'}
            paddingX={1}
            marginBottom={1}
          >
            <Text bold color={hasMeals ? 'cyan' : 'white'}>{day.label}</Text>
            {SLOTS.map((slot) => {
              const meal = day.meals.find((m) => m.slot === slot);
              return (
                <Box key={slot}>
                  <Text color="yellow">{capitalize(slot).padEnd(12, ' ')}</Text>
                  {meal ? (
                    <Text color="green">{meal.recipeTitle}</Text>
                  ) : (
                    <Text dimColor>—</Text>
                  )}
                </Box>
              );
            })}
          </Box>
        );
      })}
    </Box>
  );
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
