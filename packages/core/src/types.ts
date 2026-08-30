// Message types for conversation
export interface Message {
  role: 'system' | 'user' | 'assistant' | 'tool'
  content: string
  name?: string
  tool_calls?: ToolCall[]
  tool_call_id?: string
}

export interface ToolCall {
  id: string
  type: 'function'
  function: { name: string; arguments: string }
}

// Tool definition
export interface ToolDefinition {
  name: string
  description: string
  parameters: Record<string, unknown> // JSON Schema
  handler: (args: Record<string, unknown>) => Promise<ToolResult>
  permission: PermissionLevel
  category: ToolCategory
}

export interface ToolResult {
  output: string
  error?: string
  exitCode?: number
  metadata?: Record<string, unknown>
}

export enum PermissionLevel {
  Auto = 'auto',
  Ask = 'ask',
  Dangerous = 'dangerous'
}

export enum ToolCategory {
  FileSystem = 'filesystem',
  Terminal = 'terminal',
  Git = 'git',
  Search = 'search',
  Web = 'web',
  Memory = 'memory',
  Skills = 'skills',
  Mcp = 'mcp'
}

// Agent states
export enum AgentState {
  Idle = 'Idle',
  Understanding = 'Understanding',
  Planning = 'Planning',
  Executing = 'Executing',
  Observing = 'Observing',
  Verifying = 'Verifying',
  Replanning = 'Replanning',
  Complete = 'Complete',
  Error = 'Error'
}

// Stream chunks for TUI
export type StreamChunk = 
  | { type: 'text'; content: string }
  | { type: 'thinking'; content: string }
  | { type: 'tool_start'; tool: string; args: Record<string, unknown> }
  | { type: 'tool_end'; tool: string; result: ToolResult }
  | { type: 'state_change'; from: AgentState; to: AgentState }
  | { type: 'error'; message: string }
  | { type: 'done'; summary: string }

// Agent configuration
export interface AtlasConfig {
  model: string
  provider: string
  apiKey?: string
  baseUrl?: string
  maxIterations: number
  maxTokens: number
  temperature: number
  permissionMode: 'ask' | 'auto' | 'full'
  atlasHome: string
  projectRoot: string
}

// Session
export interface Session {
  id: string
  title: string
  model: string
  provider: string
  createdAt: Date
  updatedAt: Date
  messages: Message[]
  metadata: Record<string, unknown>
}
