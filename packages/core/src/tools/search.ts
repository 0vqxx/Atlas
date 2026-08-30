import { spawn } from 'child_process';
import { ToolDefinition, PermissionLevel, ToolCategory, ToolResult } from '../types.js';

export const grepSearchTool: ToolDefinition = {
  name: 'grep_search',
  description: 'Search for text using grep',
  parameters: {
    type: 'object',
    properties: {
      query: { type: 'string' },
      path: { type: 'string' }
    },
    required: ['query', 'path']
  },
  permission: PermissionLevel.Auto,
  category: ToolCategory.Search,
  handler: async (args): Promise<ToolResult> => {
    return new Promise((resolve) => {
      const child = spawn('grep', ['-rn', args.query as string, args.path as string]);
      let stdout = '';
      let stderr = '';
      child.stdout.on('data', (d) => { stdout += d.toString(); });
      child.stderr.on('data', (d) => { stderr += d.toString(); });
      child.on('close', (code) => {
        resolve({ output: stdout, error: stderr || undefined, exitCode: code ?? 1 });
      });
      child.on('error', (err) => {
        resolve({ output: '', error: err.message, exitCode: 1 });
      });
    });
  }
};
