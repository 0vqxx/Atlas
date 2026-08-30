import { spawn } from 'child_process';
import { ToolDefinition, PermissionLevel, ToolCategory, ToolResult } from '../types.js';

/**
 * Execute a git command and return the result.
 */
async function runGit(args: string[], cwd: string): Promise<ToolResult> {
  return new Promise((resolve) => {
    const child = spawn('git', args, { cwd });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (d) => { stdout += d.toString(); });
    child.stderr.on('data', (d) => { stderr += d.toString(); });
    child.on('close', (code) => {
      resolve({ output: stdout.trim(), error: stderr.trim() || undefined, exitCode: code ?? 1 });
    });
    child.on('error', (err) => {
      resolve({ output: '', error: err.message, exitCode: 1 });
    });
  });
}

export const gitStatusTool: ToolDefinition = {
  name: 'git_status',
  description: 'Get current git status. Shows modified, staged, and untracked files.',
  parameters: {
    type: 'object',
    properties: {
      cwd: { type: 'string', description: 'Working directory (defaults to current)' },
    },
  },
  permission: PermissionLevel.Auto,
  category: ToolCategory.Git,
  handler: (args) => runGit(['status', '--short', '--branch'], (args.cwd as string) || process.cwd()),
};

export const gitDiffTool: ToolDefinition = {
  name: 'git_diff',
  description: 'Show git diff. Shows changes in working directory or staged changes.',
  parameters: {
    type: 'object',
    properties: {
      cwd: { type: 'string', description: 'Working directory' },
      staged: { type: 'boolean', description: 'Show staged changes instead of working directory' },
      file: { type: 'string', description: 'Specific file to diff' },
    },
  },
  permission: PermissionLevel.Auto,
  category: ToolCategory.Git,
  handler: (args) => {
    const gitArgs = ['diff', '--stat'];
    if (args.staged) gitArgs.push('--staged');
    if (args.file) gitArgs.push(args.file as string);
    return runGit(gitArgs, (args.cwd as string) || process.cwd());
  },
};

export const gitLogTool: ToolDefinition = {
  name: 'git_log',
  description: 'Show recent git commits.',
  parameters: {
    type: 'object',
    properties: {
      cwd: { type: 'string', description: 'Working directory' },
      count: { type: 'number', description: 'Number of commits to show (default: 10)' },
    },
  },
  permission: PermissionLevel.Auto,
  category: ToolCategory.Git,
  handler: (args) => {
    const count = (args.count as number) || 10;
    return runGit(
      ['log', `-n`, count.toString(), '--oneline', '--decorate'],
      (args.cwd as string) || process.cwd(),
    );
  },
};

export const gitCommitTool: ToolDefinition = {
  name: 'git_commit',
  description: 'Create a git commit. Stages all changes and commits with the given message.',
  parameters: {
    type: 'object',
    properties: {
      message: { type: 'string', description: 'Commit message' },
      cwd: { type: 'string', description: 'Working directory' },
      all: { type: 'boolean', description: 'Stage all changes before committing (default: true)' },
    },
    required: ['message'],
  },
  permission: PermissionLevel.Ask,
  category: ToolCategory.Git,
  handler: async (args) => {
    const cwd = (args.cwd as string) || process.cwd();
    const stageAll = args.all !== false; // Default true

    if (stageAll) {
      const stageResult = await runGit(['add', '-A'], cwd);
      if (stageResult.exitCode !== 0) {
        return { output: '', error: `Failed to stage changes: ${stageResult.error}`, exitCode: 1 };
      }
    }

    return runGit(['commit', '-m', args.message as string], cwd);
  },
};

export const gitBranchTool: ToolDefinition = {
  name: 'git_branch',
  description: 'List, create, or switch git branches.',
  parameters: {
    type: 'object',
    properties: {
      action: { type: 'string', enum: ['list', 'create', 'switch'], description: 'Action to perform (default: list)' },
      name: { type: 'string', description: 'Branch name (for create/switch)' },
      cwd: { type: 'string', description: 'Working directory' },
    },
  },
  permission: PermissionLevel.Auto,
  category: ToolCategory.Git,
  handler: async (args) => {
    const cwd = (args.cwd as string) || process.cwd();
    const action = (args.action as string) || 'list';

    switch (action) {
      case 'create':
        if (!args.name) return { output: '', error: 'Branch name required', exitCode: 1 };
        return runGit(['checkout', '-b', args.name as string], cwd);
      case 'switch':
        if (!args.name) return { output: '', error: 'Branch name required', exitCode: 1 };
        return runGit(['checkout', args.name as string], cwd);
      case 'list':
      default:
        return runGit(['branch', '-a', '--no-color'], cwd);
    }
  },
};
