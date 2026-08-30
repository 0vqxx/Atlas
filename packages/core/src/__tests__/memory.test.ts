import { describe, it, expect, afterAll } from 'vitest';
import { MemoryStore } from '../memory/store.js';
import { MemoryRetrieval } from '../memory/retrieval.js';
import path from 'path';
import fs from 'fs/promises';

describe('Memory System', () => {
  const testDir = path.join(process.cwd(), 'test-scratch-memory');
  const store = new MemoryStore(testDir);
  const retrieval = new MemoryRetrieval(store);

  afterAll(async () => {
    try {
      await fs.rm(testDir, { recursive: true, force: true });
    } catch {}
  });

  it('adds and retrieves structured entries', async () => {
    await store.addEntry('memory', 'PostgreSQL migration convention: all migrations must be idempotent.', 'convention');
    await store.addEntry('user', 'Prefers concise responses without conversational filler.', 'preference');

    const memories = await store.getEntries('memory');
    expect(memories.length).toBeGreaterThanOrEqual(1);
    expect(memories.some(m => m.content.includes('PostgreSQL migration convention'))).toBe(true);

    const userEntries = await store.getEntries('user');
    expect(userEntries.length).toBeGreaterThanOrEqual(1);
    expect(userEntries.some(u => u.content.includes('Prefers concise responses'))).toBe(true);
  });

  it('retrieves relevant memories matching keywords', async () => {
    await store.addEntry('memory', 'Kafka event streaming setup requires SASL_SSL authentication.', 'architecture');
    const relevant = await retrieval.getRelevantMemories('How should we configure Kafka event streaming auth?');
    expect(relevant.length).toBeGreaterThanOrEqual(1);
    expect(relevant.some(r => r.content.includes('Kafka'))).toBe(true);
  });

  it('renders a formatted system prompt block', async () => {
    const block = await store.getSystemPromptBlock();
    expect(typeof block).toBe('string');
    expect(block.length).toBeGreaterThan(0);
  });
});
