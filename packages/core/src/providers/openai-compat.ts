import { OpenAI } from 'openai';
import type { ModelProvider, ChatOptions, StreamChunk, ModelInfo } from './types.js';

export class OpenAICompatProvider implements ModelProvider {
  private client: OpenAI;

  constructor(
    public readonly id: string,
    public readonly name: string,
    apiKey: string,
    baseUrl?: string,
    private defaultModel: string = 'gpt-4o'
  ) {
    this.client = new OpenAI({ apiKey, baseURL: baseUrl });
  }

  async *chat(options: ChatOptions): AsyncGenerator<StreamChunk> {
    try {
      const stream = await this.client.chat.completions.create({
        model: options.model || this.defaultModel,
        messages: options.messages as any,
        tools: options.tools as any,
        temperature: options.temperature,
        max_tokens: options.maxTokens,
        stop: options.stop,
        stream: true,
      });

      for await (const chunk of stream) {
        const choice = chunk.choices[0];
        if (!choice) continue;

        if (choice.delta?.content) {
          yield { type: 'text', content: choice.delta.content };
        }

        if (choice.delta?.tool_calls?.length) {
          for (const tc of choice.delta.tool_calls) {
            yield {
              type: 'tool_call',
              toolCall: {
                id: tc.id || '',
                name: tc.function?.name || '',
                arguments: tc.function?.arguments || '',
              },
            };
          }
        }
      }
      yield { type: 'done' };
    } catch (error: any) {
      yield { type: 'error', error: error.message };
    }
  }

  async listModels(): Promise<ModelInfo[]> {
    try {
      const response = await this.client.models.list();
      return response.data.map((m) => ({
        id: m.id,
        name: m.id,
        provider: this.name,
        contextWindow: 128000,
        supportsTools: true,
        supportsVision: true,
      }));
    } catch (e) {
      return [];
    }
  }

  supportsModel(modelId: string): boolean {
    return modelId.startsWith('gpt-') || modelId.startsWith('o1-');
  }
}
