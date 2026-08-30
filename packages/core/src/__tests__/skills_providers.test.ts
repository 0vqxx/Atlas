import { describe, it, expect } from 'vitest';
import { SkillsLoader } from '../skills/loader.js';
import { SkillsManager } from '../skills/manager.js';
import { ProviderManager } from '../providers/manager.js';

describe('Skills and Providers', () => {
  it('SkillsManager lists discovered skills', async () => {
    const manager = new SkillsManager();
    const skills = await manager.list();
    expect(Array.isArray(skills)).toBe(true);
  });

  it('ProviderManager registers and resolves model providers', () => {
    const pm = new ProviderManager();
    pm.registerProvider({
      id: 'openai',
      name: 'OpenAI',
      chat: async function* () { yield { type: 'done' }; },
      listModels: async () => [],
      supportsModel: (model: string) => model.startsWith('gpt-') || model.startsWith('o1-')
    });

    const provider = pm.resolveProvider('gpt-4o');
    expect(provider).toBeDefined();
    expect(provider?.id).toBe('openai');

    expect(pm.resolveProvider('claude-3-opus')).toBeUndefined();
  });
});
