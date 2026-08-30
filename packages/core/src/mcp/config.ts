import { promises as fs } from 'fs';
import path from 'path';

export interface MCPServerConfig {
  command: string;
  args: string[];
  env?: Record<string, string>;
}

export interface MCPConfig {
  servers: Record<string, MCPServerConfig>;
}

export class MCPConfigManager {
  private globalPath: string;
  private localPath: string;

  constructor() {
    this.globalPath = path.join(process.env.HOME || process.cwd(), '.atlas', 'mcp.json');
    this.localPath = path.join(process.cwd(), '.atlas', 'mcp.json');
  }

  private async readConfig(p: string): Promise<MCPConfig> {
    try {
      const data = await fs.readFile(p, 'utf8');
      return JSON.parse(data);
    } catch {
      return { servers: {} };
    }
  }

  async getConfig(): Promise<MCPConfig> {
    const globalConfig = await this.readConfig(this.globalPath);
    const localConfig = await this.readConfig(this.localPath);

    return {
      servers: {
        ...globalConfig.servers,
        ...localConfig.servers
      }
    };
  }
}

export async function loadMcpConfig(): Promise<MCPConfig> {
  const manager = new MCPConfigManager();
  return manager.getConfig();
}
