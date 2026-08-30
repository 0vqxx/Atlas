import fs from 'fs/promises';
import path from 'path';
import { ToolDefinition, PermissionLevel, ToolCategory, ToolResult } from '../types.js';

export const readFileTool: ToolDefinition = {
  name: 'read_file',
  description: 'Read file contents. Supports optional line range. Returns the file content with line numbers.',
  parameters: {
    type: 'object',
    properties: {
      path: { type: 'string', description: 'Path to the file to read' },
      startLine: { type: 'number', description: 'Starting line number (1-indexed)' },
      endLine: { type: 'number', description: 'Ending line number (1-indexed, inclusive)' },
    },
    required: ['path'],
  },
  permission: PermissionLevel.Auto,
  category: ToolCategory.FileSystem,
  handler: async (args: Record<string, unknown>): Promise<ToolResult> => {
    try {
      const filePath = path.resolve(args.path as string);
      const content = await fs.readFile(filePath, 'utf-8');
      const lines = content.split('\n');

      const start = Math.max(1, (args.startLine as number) || 1);
      const end = Math.min(lines.length, (args.endLine as number) || lines.length);
      const selectedLines = lines.slice(start - 1, end);

      // Add line numbers for context
      const numbered = selectedLines.map((line, i) => `${start + i}: ${line}`).join('\n');
      const header = `File: ${filePath} (${lines.length} lines total, showing ${start}-${end})`;

      return { output: `${header}\n${numbered}` };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return { output: '', error: message, exitCode: 1 };
    }
  },
};

export const writeFileTool: ToolDefinition = {
  name: 'write_file',
  description: 'Write content to a file. Creates parent directories if they do not exist.',
  parameters: {
    type: 'object',
    properties: {
      path: { type: 'string', description: 'Path to the file to write' },
      content: { type: 'string', description: 'Content to write to the file' },
    },
    required: ['path', 'content'],
  },
  permission: PermissionLevel.Ask,
  category: ToolCategory.FileSystem,
  handler: async (args: Record<string, unknown>): Promise<ToolResult> => {
    try {
      const filePath = path.resolve(args.path as string);
      await fs.mkdir(path.dirname(filePath), { recursive: true });
      await fs.writeFile(filePath, args.content as string, 'utf-8');
      const lines = (args.content as string).split('\n').length;
      return { output: `Wrote ${lines} lines to ${filePath}` };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return { output: '', error: message, exitCode: 1 };
    }
  },
};

export const patchFileTool: ToolDefinition = {
  name: 'patch_file',
  description: 'Edit a file by replacing a specific string with new content. Use this for targeted edits instead of rewriting entire files.',
  parameters: {
    type: 'object',
    properties: {
      path: { type: 'string', description: 'Path to the file to edit' },
      search: { type: 'string', description: 'Exact text to find (must match exactly)' },
      replace: { type: 'string', description: 'Replacement text' },
    },
    required: ['path', 'search', 'replace'],
  },
  permission: PermissionLevel.Ask,
  category: ToolCategory.FileSystem,
  handler: async (args: Record<string, unknown>): Promise<ToolResult> => {
    try {
      const filePath = path.resolve(args.path as string);
      const content = await fs.readFile(filePath, 'utf-8');
      const search = args.search as string;
      const replace = args.replace as string;

      if (!content.includes(search)) {
        return { output: '', error: `Search string not found in ${filePath}. Make sure the search text matches exactly (including whitespace and indentation).`, exitCode: 1 };
      }

      const occurrences = content.split(search).length - 1;
      const newContent = content.replace(search, replace);
      await fs.writeFile(filePath, newContent, 'utf-8');

      const searchLines = search.split('\n').length;
      const replaceLines = replace.split('\n').length;
      const diff = replaceLines - searchLines;
      const diffStr = diff > 0 ? `+${diff}` : diff < 0 ? `${diff}` : '±0';

      return {
        output: `Patched ${filePath} (${occurrences} occurrence${occurrences > 1 ? 's' : ''}, ${diffStr} lines)`,
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return { output: '', error: message, exitCode: 1 };
    }
  },
};

export const listDirectoryTool: ToolDefinition = {
  name: 'list_directory',
  description: 'List the contents of a directory with file types and sizes.',
  parameters: {
    type: 'object',
    properties: {
      path: { type: 'string', description: 'Path to the directory to list' },
    },
    required: ['path'],
  },
  permission: PermissionLevel.Auto,
  category: ToolCategory.FileSystem,
  handler: async (args: Record<string, unknown>): Promise<ToolResult> => {
    try {
      const dirPath = path.resolve(args.path as string);
      const entries = await fs.readdir(dirPath, { withFileTypes: true });

      const lines: string[] = [];
      for (const entry of entries) {
        const prefix = entry.isDirectory() ? 'd' : '-';
        try {
          if (!entry.isDirectory()) {
            const stat = await fs.stat(path.join(dirPath, entry.name));
            const size = stat.size < 1024 ? `${stat.size}B`
              : stat.size < 1048576 ? `${(stat.size / 1024).toFixed(1)}K`
              : `${(stat.size / 1048576).toFixed(1)}M`;
            lines.push(`${prefix} ${size.padStart(8)} ${entry.name}`);
          } else {
            lines.push(`${prefix}          ${entry.name}/`);
          }
        } catch {
          lines.push(`${prefix}          ${entry.name}`);
        }
      }

      return { output: `${dirPath} (${entries.length} entries)\n${lines.join('\n')}` };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return { output: '', error: message, exitCode: 1 };
    }
  },
};

export const searchFilesTool: ToolDefinition = {
  name: 'search_files',
  description: 'Search for files by name pattern using glob matching.',
  parameters: {
    type: 'object',
    properties: {
      pattern: { type: 'string', description: 'Glob pattern to match (e.g., "**/*.ts", "*.json")' },
      cwd: { type: 'string', description: 'Directory to search in (defaults to current)' },
    },
    required: ['pattern'],
  },
  permission: PermissionLevel.Auto,
  category: ToolCategory.FileSystem,
  handler: async (args: Record<string, unknown>): Promise<ToolResult> => {
    try {
      const { globby } = await import('globby');
      const pattern = args.pattern as string;
      const cwd = (args.cwd as string) || process.cwd();
      const files = await globby(pattern, { cwd, gitignore: true, dot: false });
      if (files.length === 0) {
        return { output: `No files matching "${pattern}" found in ${cwd}` };
      }
      return { output: `Found ${files.length} files:\n${files.join('\n')}` };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return { output: '', error: message, exitCode: 1 };
    }
  },
};
