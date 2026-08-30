import { ToolDefinition, ToolCategory, ToolResult } from '../types.js';

/**
 * Maximum tool output size before truncation.
 * 50KB is generous enough for most file reads and command outputs
 * while preventing context window explosions.
 */
const MAX_OUTPUT_CHARS = 50_000;
const MAX_ERROR_CHARS = 4_096;

export class ToolRegistry {
  private tools: Map<string, ToolDefinition> = new Map();

  /**
   * Register a tool definition.
   */
  register(definition: ToolDefinition): void {
    this.tools.set(definition.name, definition);
  }

  /**
   * Get a tool by name.
   */
  get(name: string): ToolDefinition | undefined {
    return this.tools.get(name);
  }

  /**
   * List all registered tools.
   */
  list(): ToolDefinition[] {
    return Array.from(this.tools.values());
  }

  /**
   * List tools filtered by category.
   */
  listByCategory(category: ToolCategory): ToolDefinition[] {
    return this.list().filter(tool => tool.category === category);
  }

  /**
   * Execute a tool by name with the given arguments.
   * Handles errors and output truncation.
   */
  async execute(name: string, args: Record<string, unknown>): Promise<ToolResult> {
    const tool = this.get(name);
    if (!tool) {
      return { output: '', error: `Unknown tool: "${name}". Available tools: ${this.list().map(t => t.name).join(', ')}`, exitCode: 1 };
    }

    try {
      const result = await tool.handler(args);

      // Truncate excessively long output to prevent context explosion
      if (result.output && result.output.length > MAX_OUTPUT_CHARS) {
        const truncated = result.output.length - MAX_OUTPUT_CHARS;
        result.output = result.output.slice(0, MAX_OUTPUT_CHARS) + `\n\n... (${truncated.toLocaleString()} characters truncated)`;
      }

      // Truncate error text
      if (result.error && result.error.length > MAX_ERROR_CHARS) {
        result.error = result.error.slice(0, MAX_ERROR_CHARS) + '... (truncated)';
      }

      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      const boundedMessage = message.length > MAX_ERROR_CHARS
        ? message.slice(0, MAX_ERROR_CHARS) + '... (truncated)'
        : message;
      return { output: '', error: boundedMessage, exitCode: 1 };
    }
  }

  /**
   * Get tool schemas in OpenAI function-calling format.
   * Returns just the function definitions (without the wrapper object).
   */
  getSchemas(): Array<{ name: string; description: string; parameters: Record<string, unknown> }> {
    return this.list().map(tool => ({
      name: tool.name,
      description: tool.description,
      parameters: tool.parameters,
    }));
  }

  /**
   * Get the count of registered tools.
   */
  get size(): number {
    return this.tools.size;
  }
}
