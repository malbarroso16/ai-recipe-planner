import { useState } from 'react';
import { Box, Text, useInput } from 'ink';

interface PasswordInputProps {
  onSubmit: (value: string) => void;
  isActive?: boolean;
}

export function PasswordInput({ onSubmit, isActive = true }: PasswordInputProps) {
  const [value, setValue] = useState('');

  useInput(
    (input, key) => {
      if (key.return) {
        onSubmit(value);
        return;
      }
      if (key.backspace || key.delete) {
        setValue((v) => v.slice(0, -1));
        return;
      }
      if (input && !key.ctrl && !key.meta) {
        setValue((v) => v + input);
      }
    },
    { isActive },
  );

  return (
    <Box>
      <Text>{'*'.repeat(value.length)}</Text>
      <Text inverse> </Text>
    </Box>
  );
}
