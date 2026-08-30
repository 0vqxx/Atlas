import { useState } from 'react';
import { Box, Text } from 'ink';
import TextInput from 'ink-text-input';
import { theme } from '../theme.js';

interface InputProps {
  onSubmit: (value: string) => void;
  onChange: (value: string) => void;
}

export function Input({ onSubmit, onChange }: InputProps) {
  const [value, setValue] = useState('');

  const handleChange = (val: string) => {
    setValue(val);
    onChange(val);
  };

  const handleSubmit = (val: string) => {
    if (val.trim()) {
      onSubmit(val);
      setValue('');
    }
  };

  return (
    <Box>
      <Box marginRight={1}>
        <Text color={theme.colors.accent}>{theme.brand.prompt}</Text>
      </Box>
      <TextInput
        value={value}
        onChange={handleChange}
        onSubmit={handleSubmit}
        placeholder="Tell me what you want to build."
      />
    </Box>
  );
}
