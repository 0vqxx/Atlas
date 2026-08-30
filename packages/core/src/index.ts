// Core exports
export * from './types.js';

// Agent
export { AtlasAgent } from './agent/loop.js';
export { buildSystemPrompt } from './agent/system-prompt.js';
export * from './agent/index.js';

// Tools
export { ToolRegistry, createToolRegistry } from './tools/index.js';

// Provider types (implementations imported directly)
export type { ModelProvider, ChatOptions, ModelInfo, ToolSchema } from './providers/types.js';
export type { StreamChunk as ProviderStreamChunk } from './providers/types.js';
export { OpenAICompatProvider } from './providers/openai-compat.js';
export { AnthropicProvider } from './providers/anthropic.js';
export { GoogleProvider } from './providers/google.js';
export { ForgeProvider } from './providers/forge.js';
export { ProviderManager, createProviderManager } from './providers/manager.js';

// Memory
export { MemoryStore } from './memory/store.js';
export { getRelevantMemories } from './memory/retrieval.js';

// Skills
export { SkillLoader, SkillsLoader } from './skills/loader.js';
export { SkillManager, SkillsManager } from './skills/manager.js';

// MCP
export { McpClient, MCPClientManager } from './mcp/client.js';
export { loadMcpConfig, MCPConfigManager } from './mcp/config.js';

// Permissions
export { PermissionManager } from './permissions/manager.js';
