import { describe, it, expect } from 'vitest';
import { PermissionManager } from '../permissions/manager.js';
import { PermissionLevel } from '../types.js';

describe('PermissionManager', () => {
  it('allows safe tools in auto mode', async () => {
    const pm = new PermissionManager('auto');
    const res = await pm.checkPermission('read_file', { path: 'src/index.ts' });
    expect(res.allowed).toBe(true);
  });

  it('flags dangerous terminal commands', async () => {
    const pm = new PermissionManager('auto');
    const res = await pm.checkPermission('terminal', { command: 'rm -rf /' });
    expect(res.allowed).toBe(false);
  });

  it('allows normal dev commands in auto mode', async () => {
    const pm = new PermissionManager('auto');
    const res = await pm.checkPermission('terminal', { command: 'npm test' });
    expect(res.allowed).toBe(true);
  });
});
