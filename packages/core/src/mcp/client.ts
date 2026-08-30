import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import type { ToolSchema } from '../providers/types.js';

export class MCPClientManager {
  private clients: Map<string, Client> = new Map();

  async startServer(id: string, command: string, args: string[], env?: Record<string, string>): Promise<void> {
    const processEnv: Record<string, string> = {};
    for (const [k, v] of Object.entries(process.env)) {
      if (typeof v === 'string') {
        processEnv[k] = v;
      }
    }
    if (env) {
      Object.assign(processEnv, env);
    }

    const transport = new StdioClientTransport({
      command,
      args,
      env: processEnv
    });

    const client = new Client(
      { name: `atlas-mcp-client-${id}`, version: '1.0.0' },
      { capabilities: {} }
    );

    await client.connect(transport);
    this.clients.set(id, client);
  }

  async stopServer(id: string): Promise<void> {
    const client = this.clients.get(id);
    if (client) {
      this.clients.delete(id);
    }
  }

  async getTools(serverId: string): Promise<ToolSchema[]> {
    const client = this.clients.get(serverId);
    if (!client) return [];
    const res = await client.listTools();
    return res.tools.map(tool => ({
      type: 'function',
      function: {
        name: `${serverId}_${tool.name}`,
        description: tool.description || '',
        parameters: (tool.inputSchema as Record<string, unknown>) || { type: 'object', properties: {} }
      }
    }));
  }

  async executeTool(serverId: string, toolName: string, args: any): Promise<any> {
    const client = this.clients.get(serverId);
    if (!client) throw new Error(`Server ${serverId} not found`);
    const name = toolName.startsWith(`${serverId}_`) ? toolName.substring(serverId.length + 1) : toolName;
    return client.callTool({ name, arguments: args });
  }
}

export { MCPClientManager as McpClient };
