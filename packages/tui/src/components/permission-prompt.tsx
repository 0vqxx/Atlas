import { Box, Text } from 'ink';
import { theme } from '../theme.js';

export function PermissionPrompt({ command }: { command: string }) {
  return (
    <Box flexDirection="column" borderStyle="round" borderColor={theme.colors.warning} paddingX={1}>
      <Text color={theme.colors.warning}>⚠ Atlas wants to run: {command}</Text>
      <Box marginTop={1}>
        <Text color={theme.colors.text}>[Y]es  [N]o  [A]lways allow</Text>
      </Box>
    </Box>
  );
}
