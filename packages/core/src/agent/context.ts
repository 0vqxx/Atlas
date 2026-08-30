import { Message } from '../types.js';

export class ContextManager {
  shouldCompress(messages: Message[], maxTokens: number): boolean {
    return this.estimateTokens(messages) > maxTokens * 0.8;
  }

  async compress(messages: Message[], maxTokens: number): Promise<Message[]> {
    if (!this.shouldCompress(messages, maxTokens)) {
      return messages;
    }
    
    // Keep system prompt, summarize middle, keep latest
    const systemPrompts = messages.filter(m => m.role === 'system');
    const recent = messages.slice(-5); // Keep last 5 messages
    const middle = messages.slice(systemPrompts.length, -5);
    
    if (middle.length === 0) return messages;
    
    const summaryMessage: Message = {
      role: 'system',
      content: 'Previous conversation summary: ' + middle.map(m => `[${m.role}] ${m.content.substring(0, 50)}...`).join(' ')
    };
    
    return [...systemPrompts, summaryMessage, ...recent];
  }

  estimateTokens(messages: Message[]): number {
    return messages.reduce((acc, m) => acc + Math.ceil(m.content.length / 4), 0);
  }
}
