import { OpenAICompatProvider } from './openai-compat.js';
import type { ModelProvider, ChatOptions, StreamChunk, ModelInfo } from './types.js';

export class ForgeProvider implements ModelProvider {
  public id = 'forge';
  public name = 'Forge Router';
  private underlying: OpenAICompatProvider;

  constructor(apiKey: string, baseUrl: string = 'https://api.forge.com/v1') {
    this.underlying = new OpenAICompatProvider('forge-router', 'Forge Router', apiKey, baseUrl);
  }

  async *chat(options: ChatOptions): AsyncGenerator<StreamChunk> {
    yield* this.underlying.chat(options);
  }

  async listModels(): Promise<ModelInfo[]> {
    return this.underlying.listModels();
  }

  supportsModel(_modelId: string): boolean {
    return true; // Forge router handles routing
  }
}
