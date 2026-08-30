import { Box, Text } from 'ink';
import { theme } from '../theme.js';

const commands = [
  { cmd: '/clear', desc: 'Clear conversation' },
  { cmd: '/compact', desc: 'Compact context' },
  { cmd: '/model', desc: 'Switch model' },
  { cmd: '/skills', desc: 'Manage skills' },
  { cmd: '/mcp', desc: 'MCP servers' },
  { cmd: '/status', desc: 'Agent status' },
  { cmd: '/diff', desc: 'Show changes' },
  { cmd: '/commit', desc: 'Create commit' },
  { cmd: '/init', desc: 'Initialize project' },
  { cmd: '/help', desc: 'Show help' },
  { cmd: '/quit', desc: 'Exit Atlas' },
];

export function CommandPalette() {
  return (
    <Box flexDirection="column" borderStyle="round" borderColor={theme.colors.accent} paddingX={1} width={40}>
      {commands.map((c, i) => (
        <Box key={i}>
          <Box width={12}>
            <Text color={theme.colors.text}>{c.cmd}</Text>
          </Box>
          <Text color={theme.colors.muted}>{c.desc}</Text>
        </Box>
      ))}
    </Box>
  );
}
