import { GoogleGenerativeAI } from '@google/generative-ai';
import type { ModelProvider, ChatOptions, StreamChunk, ModelInfo } from './types.js';

export class GoogleProvider implements ModelProvider {
  public id = 'google';
  public name = 'Google';
  private client: GoogleGenerativeAI;

  constructor(apiKey: string) {
    this.client = new GoogleGenerativeAI(apiKey);
  }

  async *chat(options: ChatOptions): AsyncGenerator<StreamChunk> {
    try {
      const model = this.client.getGenerativeModel({ model: options.model || 'gemini-1.5-pro' });
      const prompt = options.messages.map(m => m.content).join('\n');
      
      const result = await model.generateContentStream(prompt as any);

      for await (const chunk of result.stream) {
        const text = chunk.text();
        if (text) {
          yield { type: 'text', content: text };
        }
      }
      yield { type: 'done' };
    } catch (error: any) {
      yield { type: 'error', error: error.message };
    }
  }

  async listModels(): Promise<ModelInfo[]> {
    return [
      {
        id: 'gemini-1.5-pro',
        name: 'Gemini 1.5 Pro',
        provider: this.name,
        contextWindow: 2000000,
        supportsTools: true,
        supportsVision: true,
      },
    ];
  }

  supportsModel(modelId: string): boolean {
    return modelId.startsWith('gemini-');
  }
}
