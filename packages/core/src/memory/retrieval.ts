import { MemoryStore, MemoryEntry } from './store.js';

export class MemoryRetrieval {
  constructor(private store: MemoryStore) {}

  async getRelevantMemories(context: string, limit: number = 5): Promise<MemoryEntry[]> {
    const allMemories = await this.store.getEntries('memory');
    const allUser = await this.store.getEntries('user');
    const combined = [...allMemories, ...allUser];
    
    const keywords = context.toLowerCase().split(/\W+/).filter(w => w.length > 3);
    
    const scored = combined.map(entry => {
      let score = 0;
      const content = entry.content.toLowerCase();
      for (const kw of keywords) {
        if (content.includes(kw)) score++;
      }
      return { entry, score };
    });
    
    scored.sort((a, b) => b.score - a.score);
    
    return scored.slice(0, limit).map(s => s.entry);
  }
}

export async function getRelevantMemories(store: MemoryStore, context: string, limit: number = 5): Promise<MemoryEntry[]> {
  const retrieval = new MemoryRetrieval(store);
  return retrieval.getRelevantMemories(context, limit);
}
