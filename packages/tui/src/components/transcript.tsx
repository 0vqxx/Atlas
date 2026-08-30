import { Box, Text } from 'ink';
import { theme } from '../theme.js';
import { Markdown } from './markdown.js';
import { ToolDisplay } from './tool-display.js';

interface TranscriptProps {
  messages: any[];
}

export function Transcript({ messages }: TranscriptProps) {
  return (
    <Box flexDirection="column">
      {messages.map((msg, idx) => (
        <Box key={idx} marginBottom={1} flexDirection="column">
          {msg.role === 'user' ? (
            <Box>
              <Text color={theme.colors.accent}>{theme.brand.prompt} </Text>
              <Text color={theme.colors.text}>{msg.content}</Text>
            </Box>
          ) : msg.role === 'tool' ? (
            <ToolDisplay tool={msg} />
          ) : (
            <Markdown content={msg.content} />
          )}
        </Box>
      ))}
    </Box>
  );
}
