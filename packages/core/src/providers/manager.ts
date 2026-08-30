import type { ModelProvider } from './types.js';
import { OpenAICompatProvider } from './openai-compat.js';
import { AnthropicProvider } from './anthropic.js';
import { GoogleProvider } from './google.js';
import { ForgeProvider } from './forge.js';

export class ProviderManager {
  private providers: Map<string, ModelProvider> = new Map();
  private currentModel?: string;

  registerProvider(provider: ModelProvider): void {
    this.providers.set(provider.id, provider);
  }

  getProvider(id: string): ModelProvider | undefined {
    return this.providers.get(id);
  }

  resolveProvider(model: string): ModelProvider | undefined {
    for (const provider of this.providers.values()) {
      if (provider.supportsModel(model)) {
        return provider;
      }
    }
    return undefined;
  }

  listProviders(): ModelProvider[] {
    return Array.from(this.providers.values());
  }

  getCurrentModel(): string | undefined {
    return this.currentModel;
  }

  switchModel(model: string): void {
    if (!this.resolveProvider(model)) {
      throw new Error(`No provider supports model: ${model}`);
    }
    this.currentModel = model;
  }
}

export function createProviderManager(config: Record<string, string>): ProviderManager {
  const manager = new ProviderManager();
  
  if (config.OPENAI_API_KEY) {
    manager.registerProvider(new OpenAICompatProvider('openai', 'OpenAI', config.OPENAI_API_KEY));
  }
  if (config.ANTHROPIC_API_KEY) {
    manager.registerProvider(new AnthropicProvider(config.ANTHROPIC_API_KEY));
  }
  if (config.GOOGLE_API_KEY) {
    manager.registerProvider(new GoogleProvider(config.GOOGLE_API_KEY));
  }
  if (config.FORGE_API_KEY) {
    manager.registerProvider(new ForgeProvider(config.FORGE_API_KEY));
  }

  return manager;
}
