import { Box, Text } from 'ink';
import { theme } from '../theme.js';

export function Markdown({ content }: { content: string }) {
  return (
    <Box>
      <Text color={theme.colors.text}>{content}</Text>
    </Box>
  );
}
