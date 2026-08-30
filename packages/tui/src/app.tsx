import { useState } from 'react';
import { Box, Text } from 'ink';
import { Transcript } from './components/transcript.js';
import { Input } from './components/input.js';
import { StatusBar } from './components/status-bar.js';
import { renderBanner } from './banner.js';
import { CommandPalette } from './components/command-palette.js';

export function App() {
  const [messages, setMessages] = useState<any[]>([]);
  const [showPalette, setShowPalette] = useState(false);

  const handleSubmit = (value: string) => {
    if (value.startsWith('/')) {
      setShowPalette(false);
    } else {
      setMessages([...messages, { role: 'user', content: value }]);
    }
  };

  const handleInput = (value: string) => {
    if (value.startsWith('/')) {
      setShowPalette(true);
    } else {
      setShowPalette(false);
    }
  };

  return (
    <Box flexDirection="column" minHeight={20}>
      {messages.length === 0 && (
        <Box marginBottom={1}>
          <Text>{renderBanner()}</Text>
        </Box>
      )}
      
      <Box flexGrow={1} overflowY="hidden">
        <Transcript messages={messages} />
      </Box>

      {showPalette && <CommandPalette />}

      <StatusBar model="claude-sonnet-4" status="idle" tokens={1250} />

      <Box marginTop={1}>
        <Input onSubmit={handleSubmit} onChange={handleInput} />
      </Box>
    </Box>
  );
}
