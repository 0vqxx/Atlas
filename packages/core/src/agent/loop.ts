import { AtlasConfig, Message, StreamChunk, AgentState, ToolCall } from '../types.js';
import { ToolRegistry } from '../tools/registry.js';
import type { ModelProvider, ChatOptions, ToolSchema } from '../providers/types.js';
import { buildSystemPrompt } from './system-prompt.js';

/**
 * AtlasAgent — the core autonomous engineering loop.
 *
 * State machine:
 *   IDLE → UNDERSTANDING → EXECUTING → OBSERVING → VERIFYING → COMPLETE
 *                                ↑                      ↓
 *                                └──── REPLANNING ──────┘
 */
export class AtlasAgent {
  private config: AtlasConfig;
  private provider: ModelProvider;
  private toolRegistry: ToolRegistry;
  private memoryStore: { getSystemPromptBlock: () => Promise<string> | string } | null;
  private permissionManager: { checkPermission: (tool: string, args: Record<string, unknown>) => Promise<{ allowed: boolean; reason?: string }> } | null;
  private state: AgentState = AgentState.Idle;
  private messages: Message[] = [];
  private systemPrompt: string = '';

  constructor(
    config: AtlasConfig,
    provider: ModelProvider,
    toolRegistry: ToolRegistry,
    memoryStore?: { getSystemPromptBlock: () => Promise<string> | string } | null,
    permissionManager?: { checkPermission: (tool: string, args: Record<string, unknown>) => Promise<{ allowed: boolean; reason?: string }> } | null,
  ) {
    this.config = config;
    this.provider = provider;
    this.toolRegistry = toolRegistry;
    this.memoryStore = memoryStore ?? null;
    this.permissionManager = permissionManager ?? null;
  }

  /**
   * Initialize the system prompt with context about the environment.
   */
  private async initializeSystemPrompt(): Promise<void> {
    const memoryBlock = this.memoryStore ? await this.memoryStore.getSystemPromptBlock() : '';

    this.systemPrompt = buildSystemPrompt({
      projectRoot: this.config.projectRoot,
      platform: `${process.platform} ${process.arch}`,
      memoryBlock: memoryBlock || undefined,
    });

    if (this.messages.length === 0 || this.messages[0]?.role !== 'system') {
      this.messages.unshift({ role: 'system', content: this.systemPrompt });
    } else {
      this.messages[0] = { role: 'system', content: this.systemPrompt };
    }
  }

  getMessages(): Message[] {
    return [...this.messages];
  }

  getState(): AgentState {
    return this.state;
  }

  reset(): void {
    this.messages = [];
    this.state = AgentState.Idle;
  }

  private getToolSchemas(): ToolSchema[] {
    return this.toolRegistry.getSchemas().map(schema => ({
      type: 'function' as const,
      function: schema as { name: string; description: string; parameters: Record<string, unknown> },
    }));
  }

  private async *callProvider(): AsyncGenerator<StreamChunk, Message | null, undefined> {
    const tools = this.getToolSchemas();

    const options: ChatOptions = {
      model: this.config.model,
      messages: this.messages,
      tools: tools.length > 0 ? tools : undefined,
      temperature: this.config.temperature,
      maxTokens: this.config.maxTokens,
    };

    let textContent = '';
    const toolCalls: Map<number, { id: string; name: string; arguments: string }> = new Map();

    try {
      const stream = this.provider.chat(options);

      for await (const chunk of stream) {
        switch (chunk.type) {
          case 'text':
            if (chunk.content) {
              textContent += chunk.content;
              yield { type: 'text', content: chunk.content };
            }
            break;

          case 'thinking':
            if (chunk.content) {
              yield { type: 'thinking', content: chunk.content };
            }
            break;

          case 'tool_call':
            if (chunk.toolCall) {
              const tc = chunk.toolCall;
              const existing = toolCalls.get(toolCalls.size);
              if (tc.id) {
                toolCalls.set(toolCalls.size, {
                  id: tc.id,
                  name: tc.name || existing?.name || '',
                  arguments: (existing?.arguments || '') + (tc.arguments || ''),
                });
              } else if (existing) {
                existing.arguments += tc.arguments || '';
                existing.name = tc.name || existing.name;
              }
            }
            break;

          case 'error':
            yield { type: 'error', message: chunk.error || 'Unknown provider error' };
            return null;

          case 'done':
            break;
        }
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      yield { type: 'error', message: `Provider error: ${message}` };
      return null;
    }

    const assistantMessage: Message = {
      role: 'assistant',
      content: textContent,
    };

    if (toolCalls.size > 0) {
      assistantMessage.tool_calls = Array.from(toolCalls.values()).map(tc => ({
        id: tc.id,
        type: 'function' as const,
        function: { name: tc.name, arguments: tc.arguments },
      }));
    }

    return assistantMessage;
  }

  private async *executeTool(toolCall: ToolCall): AsyncGenerator<StreamChunk, void, undefined> {
    let args: Record<string, unknown>;
    try {
      args = JSON.parse(toolCall.function.arguments);
    } catch {
      yield { type: 'tool_start', tool: toolCall.function.name, args: {} };
      yield {
        type: 'tool_end',
        tool: toolCall.function.name,
        result: { output: '', error: `Invalid tool arguments: ${toolCall.function.arguments}` },
      };
      this.messages.push({
        role: 'tool',
        content: `Error: Invalid tool arguments`,
        tool_call_id: toolCall.id,
      });
      return;
    }

    yield { type: 'tool_start', tool: toolCall.function.name, args };

    if (this.permissionManager) {
      const permission = await this.permissionManager.checkPermission(toolCall.function.name, args);
      if (!permission.allowed) {
        const result = { output: '', error: `Permission denied: ${permission.reason || 'Operation not allowed'}` };
        yield { type: 'tool_end', tool: toolCall.function.name, result };
        this.messages.push({
          role: 'tool',
          content: `Permission denied: ${permission.reason || 'Operation not allowed'}`,
          tool_call_id: toolCall.id,
        });
        return;
      }
    }

    try {
      const result = await this.toolRegistry.execute(toolCall.function.name, args);
      yield { type: 'tool_end', tool: toolCall.function.name, result };

      const content = result.error
        ? `Error: ${result.error}\n${result.output || ''}`
        : result.output;

      this.messages.push({
        role: 'tool',
        content: content.slice(0, 50000),
        tool_call_id: toolCall.id,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      const result = { output: '', error: errorMessage };
      yield { type: 'tool_end', tool: toolCall.function.name, result };
      this.messages.push({
        role: 'tool',
        content: `Tool execution error: ${errorMessage}`,
        tool_call_id: toolCall.id,
      });
    }
  }

  async *run(userMessage: string): AsyncGenerator<StreamChunk> {
    await this.initializeSystemPrompt();
    const previousState = this.state;
    this.state = AgentState.Understanding;
    yield { type: 'state_change', from: previousState, to: AgentState.Understanding };

    this.messages.push({ role: 'user', content: userMessage });

    let iteration = 0;

    while (iteration < this.config.maxIterations) {
      iteration++;

      this.state = AgentState.Executing;
      yield { type: 'state_change', from: AgentState.Understanding, to: AgentState.Executing };

      const providerStream = this.callProvider();
      let assistantMessage: Message | null = null;

      while (true) {
        const { value, done } = await providerStream.next();
        if (done) {
          assistantMessage = value ?? null;
          break;
        }
        if (value) {
          yield value;
        }
      }

      if (!assistantMessage) {
        this.state = AgentState.Error;
        yield { type: 'error', message: 'Failed to get response from model.' };
        return;
      }

      this.messages.push(assistantMessage);

      if (assistantMessage.tool_calls && assistantMessage.tool_calls.length > 0) {
        this.state = AgentState.Observing;
        yield { type: 'state_change', from: AgentState.Executing, to: AgentState.Observing };

        for (const toolCall of assistantMessage.tool_calls) {
          yield* this.executeTool(toolCall);
        }

        continue;
      }

      this.state = AgentState.Complete;
      yield { type: 'state_change', from: AgentState.Executing, to: AgentState.Complete };
      yield { type: 'done', summary: assistantMessage.content || 'Task complete.' };
      return;
    }

    this.state = AgentState.Error;
    yield {
      type: 'error',
      message: `Reached maximum iterations (${this.config.maxIterations}). The task may be incomplete.`,
    };
  }
}
