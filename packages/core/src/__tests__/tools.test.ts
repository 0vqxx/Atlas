import { describe, it, expect, afterAll } from 'vitest';
import { createToolRegistry } from '../tools/index.js';
import { ToolCategory } from '../types.js';
import path from 'path';
import fs from 'fs/promises';

describe('ToolRegistry', () => {
  const testFilePath = path.join(process.cwd(), 'test-scratch-file.txt');

  afterAll(async () => {
    try {
      await fs.unlink(testFilePath);
    } catch {}
  });

  it('registers built-in tools properly', () => {
    const registry = createToolRegistry();
    const tools = registry.list();
    expect(tools.length).toBeGreaterThanOrEqual(10);
    
    expect(registry.get('read_file')).toBeDefined();
    expect(registry.get('write_file')).toBeDefined();
    expect(registry.get('patch_file')).toBeDefined();
    expect(registry.get('list_directory')).toBeDefined();
    expect(registry.get('terminal')).toBeDefined();
    expect(registry.get('git_status')).toBeDefined();
    expect(registry.get('git_diff')).toBeDefined();
  });

  it('filters tools by category', () => {
    const registry = createToolRegistry();
    const fileTools = registry.listByCategory(ToolCategory.FileSystem);
    expect(fileTools.length).toBeGreaterThanOrEqual(4);
    expect(fileTools.some(t => t.name === 'read_file')).toBe(true);
  });

  it('executes read_file, write_file, and patch_file cleanly', async () => {
    const registry = createToolRegistry();
    
    // Write
    const writeRes = await registry.execute('write_file', {
      path: testFilePath,
      content: 'Hello Atlas\nAutonomous Engineering Agent\nLine 3'
    });
    expect(writeRes.exitCode).toBeUndefined();
    expect(writeRes.output).toContain('Wrote 3 lines');

    // Read full
    const readRes = await registry.execute('read_file', { path: testFilePath });
    expect(readRes.output).toContain('Hello Atlas');
    expect(readRes.output).toContain('Line 3');

    // Read range
    const rangeRes = await registry.execute('read_file', { path: testFilePath, startLine: 2, endLine: 2 });
    expect(rangeRes.output).toContain('Autonomous Engineering Agent');

    // Patch
    const patchRes = await registry.execute('patch_file', {
      path: testFilePath,
      search: 'Autonomous Engineering Agent',
      replace: 'Forge Engineering Agent'
    });
    expect(patchRes.output).toContain('Patched');

    const verifyRead = await registry.execute('read_file', { path: testFilePath });
    expect(verifyRead.output).toContain('Forge Engineering Agent');
  });

  it('executes terminal tool with stdout and exit codes', async () => {
    const registry = createToolRegistry();
    const res = await registry.execute('terminal', { command: 'echo "Atlas Autonomous Agent"' });
    expect(res.exitCode).toBe(0);
    expect(res.output.trim()).toBe('Atlas Autonomous Agent');
  });

  it('handles unknown tools safely', async () => {
    const registry = createToolRegistry();
    const res = await registry.execute('non_existent_tool', {});
    expect(res.exitCode).toBe(1);
    expect(res.error).toContain('Unknown tool');
  });
});
