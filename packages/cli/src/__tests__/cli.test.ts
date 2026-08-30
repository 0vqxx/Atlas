import { describe, it, expect } from 'vitest';
import { loadConfig } from '../config.js';

describe('CLI Configuration', () => {
  it('loads default configuration', () => {
    const config = loadConfig();
    expect(config.model).toBeDefined();
    expect(config.provider).toBeDefined();
    expect(config.permissionMode).toBe('auto');
  });

  it('allows overriding model via options', () => {
    const config = loadConfig({ model: 'gpt-4o', provider: 'openai' });
    expect(config.model).toBe('gpt-4o');
    expect(config.provider).toBe('openai');
  });
});
