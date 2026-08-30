import { Box, Text } from 'ink';
import { theme } from '../theme.js';

interface StatusBarProps {
  model: string;
  status: string;
  tokens: number;
}

export function StatusBar({ model, status, tokens }: StatusBarProps) {
  return (
    <Box paddingX={1} marginTop={1} justifyContent="space-between">
      <Text color={theme.colors.muted}>Model: <Text color={theme.colors.accent}>{model}</Text></Text>
      <Text color={theme.colors.muted}>Status: <Text color={theme.colors.accent}>{status}</Text></Text>
      <Text color={theme.colors.muted}>Tokens: <Text color={theme.colors.accent}>{tokens}</Text></Text>
    </Box>
  );
}
