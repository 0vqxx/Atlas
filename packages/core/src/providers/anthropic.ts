import Anthropic from '@anthropic-ai/sdk';
import type { ModelProvider, ChatOptions, StreamChunk, ModelInfo } from './types.js';

export class AnthropicProvider implements ModelProvider {
  public id = 'anthropic';
  public name = 'Anthropic';
  private client: Anthropic;

  constructor(apiKey: string) {
    this.client = new Anthropic({ apiKey });
  }

  async *chat(options: ChatOptions): AsyncGenerator<StreamChunk> {
    try {
      const stream = await this.client.messages.create({
        model: options.model || 'claude-3-5-sonnet-latest',
        messages: options.messages as any,
        tools: options.tools as any,
        temperature: options.temperature,
        max_tokens: options.maxTokens || 4096,
        stop_sequences: options.stop,
        stream: true,
      });

      for await (const chunk of stream) {
        if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
          yield { type: 'text', content: chunk.delta.text };
        } else if (chunk.type === 'content_block_delta' && chunk.delta.type === 'input_json_delta') {
           yield {
             type: 'tool_call',
             toolCall: {
               id: 'tool_call_' + chunk.index,
               name: '',
               arguments: chunk.delta.partial_json,
             }
           }
        } else if (chunk.type === 'content_block_start' && chunk.content_block.type === 'tool_use') {
           yield {
             type: 'tool_call',
             toolCall: {
               id: chunk.content_block.id,
               name: chunk.content_block.name,
               arguments: '',
             }
           }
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
        id: 'claude-3-5-sonnet-latest',
        name: 'Claude 3.5 Sonnet',
        provider: this.name,
        contextWindow: 200000,
        supportsTools: true,
        supportsVision: true,
      },
    ];
  }

  supportsModel(modelId: string): boolean {
    return modelId.startsWith('claude-');
  }
}
