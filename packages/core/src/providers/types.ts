import type { Message } from '../types.js'

export interface ChatOptions {
  model: string
  messages: Message[]
  tools?: ToolSchema[]
  temperature?: number
  maxTokens?: number
  stop?: string[]
}

export interface StreamChunk {
  type: 'text' | 'thinking' | 'tool_call' | 'usage' | 'done' | 'error'
  content?: string
  toolCall?: { id: string; name: string; arguments: string }
  usage?: { promptTokens: number; completionTokens: number; totalTokens: number }
  error?: string
}

export interface ModelInfo {
  id: string
  name: string
  provider: string
  contextWindow: number
  maxOutputTokens?: number
  supportsTools: boolean
  supportsVision: boolean
}

export interface ModelProvider {
  id: string
  name: string
  chat(options: ChatOptions): AsyncGenerator<StreamChunk>
  listModels(): Promise<ModelInfo[]>
  supportsModel(modelId: string): boolean
}

export interface ToolSchema {
  type: 'function'
  function: {
    name: string
    description: string
    parameters: Record<string, unknown>
  }
}
