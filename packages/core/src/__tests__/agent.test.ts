import { describe, it, expect } from 'vitest';
import { AtlasAgent } from '../agent/loop.js';
import { createToolRegistry } from '../tools/index.js';
import { AtlasConfig, AgentState } from '../types.js';
import type { ModelProvider, ChatOptions, StreamChunk, ModelInfo } from '../providers/types.js';

class MockModelProvider implements ModelProvider {
  public id = 'mock';
  public name = 'Mock Provider';
  private responses: StreamChunk[][] = [];

  constructor(responses: StreamChunk[][]) {
    this.responses = responses;
  }

  async *chat(_options: ChatOptions): AsyncGenerator<StreamChunk> {
    const nextResponse = this.responses.shift() || [{ type: 'done' }];
    for (const chunk of nextResponse) {
      yield chunk;
    }
  }

  async listModels(): Promise<ModelInfo[]> {
    return [];
  }

  supportsModel(_modelId: string): boolean {
    return true;
  }
}

describe('AtlasAgent Autonomous Loop', () => {
  const config: AtlasConfig = {
    model: 'mock-model',
    provider: 'mock',
    maxIterations: 5,
    maxTokens: 4096,
    temperature: 0,
    permissionMode: 'auto',
    atlasHome: '/tmp/.atlas',
    projectRoot: '/tmp/test-project'
  };

  it('runs direct turn to completion when no tool calls are made', async () => {
    const provider = new MockModelProvider([
      [
        { type: 'text', content: 'Task completed directly.' },
        { type: 'done' }
      ]
    ]);
    const registry = createToolRegistry();
    const agent = new AtlasAgent(config, provider, registry);

    const chunks = [];
    for await (const chunk of agent.run('Explain architecture')) {
      chunks.push(chunk);
    }

    expect(chunks.some(c => c.type === 'state_change' && (c as any).to === AgentState.Understanding)).toBe(true);
    expect(chunks.some(c => c.type === 'state_change' && (c as any).to === AgentState.Executing)).toBe(true);
    expect(chunks.some(c => c.type === 'state_change' && (c as any).to === AgentState.Complete)).toBe(true);
    expect(chunks.some(c => c.type === 'text' && (c as any).content.includes('Task completed directly.'))).toBe(true);
    expect(agent.getState()).toBe(AgentState.Complete);
  });

  it('executes tools iteratively and completes when model is satisfied', async () => {
    const provider = new MockModelProvider([
      // First turn: model calls tool
      [
        {
          type: 'tool_call',
          toolCall: {
            id: 'call_1',
            name: 'terminal',
            arguments: JSON.stringify({ command: 'echo "hello from test"' })
          }
        },
        { type: 'done' }
      ],
      // Second turn: model observes output and completes
      [
        { type: 'text', content: 'Verification complete.' },
        { type: 'done' }
      ]
    ]);

    const registry = createToolRegistry();
    const agent = new AtlasAgent(config, provider, registry);

    const chunks = [];
    for await (const chunk of agent.run('Run test command')) {
      chunks.push(chunk);
    }

    expect(chunks.some(c => c.type === 'tool_start' && (c as any).tool === 'terminal')).toBe(true);
    expect(chunks.some(c => c.type === 'tool_end' && (c as any).tool === 'terminal')).toBe(true);
    expect(chunks.some(c => c.type === 'state_change' && (c as any).to === AgentState.Complete)).toBe(true);
    expect(agent.getMessages().length).toBeGreaterThanOrEqual(4); // system, user, assistant (tool call), tool result, assistant (final)
  });
});
