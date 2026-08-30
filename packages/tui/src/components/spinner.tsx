import { useState, useEffect } from 'react';
import { Box, Text } from 'ink';
import { theme } from '../theme.js';

export function Spinner({ message }: { message: string }) {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setFrame(f => (f + 1) % theme.symbols.spinner.length);
    }, 80);
    return () => clearInterval(timer);
  }, []);

  return (
    <Box>
      <Text color={theme.colors.accent}>{theme.symbols.spinner[frame]} </Text>
      <Text color={theme.colors.text}>{message}</Text>
    </Box>
  );
}
