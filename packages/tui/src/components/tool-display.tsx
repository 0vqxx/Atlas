import { useState } from 'react';
import { Box, Text } from 'ink';
import { theme } from '../theme.js';

export function ToolDisplay({ tool }: { tool: any }) {
  const [expanded] = useState(false);

  return (
    <Box flexDirection="column" borderStyle="round" borderColor={theme.colors.border} paddingX={1}>
      <Box>
        <Text color={theme.colors.accent}>{theme.brand.toolPrefix} </Text>
        <Text color={theme.colors.textDim}>Running {tool.name || 'tool'}</Text>
      </Box>
      {expanded && tool.output && (
        <Box paddingLeft={2}>
          <Text color={theme.colors.text}>{tool.output}</Text>
        </Box>
      )}
    </Box>
  );
}
