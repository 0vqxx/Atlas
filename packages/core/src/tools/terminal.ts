import { spawn } from 'child_process';
import { ToolDefinition, PermissionLevel, ToolCategory, ToolResult } from '../types.js';

export const terminalTool: ToolDefinition = {
  name: 'terminal',
  description: 'Execute a shell command. Returns stdout, stderr, and exit code.',
  parameters: {
    type: 'object',
    properties: {
      command: { type: 'string', description: 'The command to execute' },
      timeout: { type: 'number', description: 'Timeout in seconds (default: 120)' },
      background: { type: 'boolean', description: 'Run in background' },
      cwd: { type: 'string', description: 'Working directory' }
    },
    required: ['command']
  },
  permission: PermissionLevel.Ask,
  category: ToolCategory.Terminal,
  handler: async (args: Record<string, unknown>): Promise<ToolResult> => {
    const command = args.command as string;
    const timeout = (args.timeout as number) || 120;
    const background = args.background as boolean;
    const cwd = (args.cwd as string) || process.cwd();

    if (background) {
      const child = spawn(command, { shell: true, cwd, stdio: 'ignore', detached: true });
      child.unref();
      return { output: `Started background process with PID ${child.pid}`, exitCode: 0 };
    }

    return new Promise((resolve) => {
      const child = spawn(command, { shell: true, cwd });
      
      let stdout = '';
      let stderr = '';
      
      child.stdout.on('data', (data) => {
        stdout += data.toString();
      });
      
      child.stderr.on('data', (data) => {
        stderr += data.toString();
      });
      
      const timer = setTimeout(() => {
        child.kill();
        resolve({ output: stdout, error: stderr + '\nCommand timed out.', exitCode: 124 });
      }, timeout * 1000);
      
      child.on('close', (code) => {
        clearTimeout(timer);
        resolve({ output: stdout, error: stderr || undefined, exitCode: code ?? 1 });
      });
      
      child.on('error', (err) => {
        clearTimeout(timer);
        resolve({ output: stdout, error: err.message, exitCode: 1 });
      });
    });
  }
};
