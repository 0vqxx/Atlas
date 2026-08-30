import { promises as fs } from 'fs';
import path from 'path';

export interface MemoryEntry {
  content: string;
  category: string;
  timestamp: number;
}

export class MemoryStore {
  private baseDir: string;
  private memoryPath: string;
  private userPath: string;

  constructor(baseDir?: string) {
    this.baseDir = baseDir || (process.env.ATLAS_HOME ? path.join(process.env.ATLAS_HOME, 'memory') : path.join(process.cwd(), '.atlas', 'memory'));
    this.memoryPath = path.join(this.baseDir, 'MEMORY.md');
    this.userPath = path.join(this.baseDir, 'USER.md');
  }

  private async ensureDir() {
    await fs.mkdir(this.baseDir, { recursive: true });
    if (!(await this.fileExists(this.memoryPath))) {
      await fs.writeFile(this.memoryPath, '', 'utf8');
    }
    if (!(await this.fileExists(this.userPath))) {
      await fs.writeFile(this.userPath, '', 'utf8');
    }
  }

  private async fileExists(p: string): Promise<boolean> {
    try {
      await fs.access(p);
      return true;
    } catch {
      return false;
    }
  }

  private getPath(target: 'memory' | 'user'): string {
    return target === 'memory' ? this.memoryPath : this.userPath;
  }

  async addEntry(target: 'memory' | 'user', content: string, category: string): Promise<void> {
    await this.ensureDir();
    const filePath = this.getPath(target);
    const entry = `\n§\nCategory: ${category}\nTimestamp: ${Date.now()}\n\n${content}\n`;
    await fs.appendFile(filePath, entry, 'utf8');
  }

  async removeEntry(target: 'memory' | 'user', substring: string): Promise<void> {
    await this.ensureDir();
    const filePath = this.getPath(target);
    const data = await fs.readFile(filePath, 'utf8');
    const sections = data.split('§');
    const filtered = sections.filter(sec => !sec.includes(substring));
    await fs.writeFile(filePath, filtered.join('§'), 'utf8');
  }

  async replaceEntry(target: 'memory' | 'user', oldSubstring: string, newContent: string): Promise<void> {
    await this.ensureDir();
    const filePath = this.getPath(target);
    const data = await fs.readFile(filePath, 'utf8');
    const sections = data.split('§');
    const replaced = sections.map(sec => sec.includes(oldSubstring) ? newContent : sec);
    await fs.writeFile(filePath, replaced.join('§'), 'utf8');
  }

  async getEntries(target: 'memory' | 'user'): Promise<MemoryEntry[]> {
    await this.ensureDir();
    const filePath = this.getPath(target);
    const data = await fs.readFile(filePath, 'utf8');
    const sections = data.split('§').filter(s => s.trim().length > 0);
    
    return sections.map(sec => {
      const matchCat = sec.match(/Category: (.*)/);
      const matchTime = sec.match(/Timestamp: (\d+)/);
      const contentMatch = sec.split('\n\n').slice(1).join('\n\n').trim();
      return {
        category: matchCat && matchCat[1] ? matchCat[1] : 'unknown',
        timestamp: matchTime && matchTime[1] ? parseInt(matchTime[1], 10) : 0,
        content: contentMatch || sec.trim()
      };
    });
  }

  async getSystemPromptBlock(): Promise<string> {
    const memory = await this.getEntries('memory');
    const user = await this.getEntries('user');
    
    let block = '';
    if (user.length > 0) {
      block += 'User Preferences:\n' + user.map(u => u.content).join('\n') + '\n\n';
    }
    if (memory.length > 0) {
      block += 'Project Memories:\n' + memory.map(m => m.content).join('\n') + '\n';
    }
    return block.substring(0, 4000);
  }
}
