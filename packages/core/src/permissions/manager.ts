export type PermissionMode = 'ask' | 'auto' | 'full';

export interface PermissionResult {
  allowed: boolean;
  reason?: string;
}

export class PermissionManager {
  constructor(
    private mode: PermissionMode = 'auto',
    private askCallback?: (tool: string, args: Record<string, unknown>) => Promise<boolean>
  ) {}

  async checkPermission(tool: string, args: Record<string, unknown>): Promise<PermissionResult> {
    if (this.mode === 'ask') {
      if (!this.askCallback) return { allowed: false, reason: 'Ask mode requires user interaction callback' };
      const allowed = await this.askCallback(tool, args);
      return { allowed, reason: allowed ? 'User approved' : 'User denied' };
    }

    const isDangerous = this.isDangerousOperation(tool, args);

    if (this.mode === 'full') {
      if (isDangerous.extreme) {
        if (!this.askCallback) return { allowed: false, reason: isDangerous.reason };
        const allowed = await this.askCallback(tool, args);
        return { allowed, reason: allowed ? 'User approved override' : isDangerous.reason };
      }
      return { allowed: true, reason: 'Auto-approved by full mode' };
    }

    // auto mode
    if (isDangerous.any) {
      if (!this.askCallback) return { allowed: false, reason: isDangerous.reason };
      const allowed = await this.askCallback(tool, args);
      return { allowed, reason: allowed ? 'User approved' : 'User denied' };
    }

    return { allowed: true, reason: 'Safe operation auto-approved' };
  }

  private isDangerousOperation(tool: string, args: Record<string, unknown>): { any: boolean, extreme: boolean, reason?: string } {
    if (tool === 'terminal' || tool === 'run_command') {
      const cmd = (args.command || args.CommandLine) as string;
      if (!cmd) return { any: false, extreme: false };
      
      const dangerousPatterns = [
        { pattern: /\brm\s+-rf\b/, extreme: true, reason: 'Destructive deletion' },
        { pattern: /\bgit\s+push\s+--force\b/, extreme: true, reason: 'Force git push' },
        { pattern: /\bsudo\b/, extreme: true, reason: 'Sudo command' },
        { pattern: /\bchmod\b/, extreme: false, reason: 'Changing permissions' },
        { pattern: /\bcurl\b|\bwget\b/, extreme: false, reason: 'Network access' }
      ];

      for (const p of dangerousPatterns) {
        if (p.pattern.test(cmd)) {
          return { any: true, extreme: p.extreme, reason: p.reason };
        }
      }
      
      if (/\b(git commit|npm publish|yarn publish)\b/.test(cmd)) {
        return { any: true, extreme: false, reason: 'Modification command' };
      }
    }
    
    if (tool === 'write_file' || tool === 'patch_file' || tool === 'write_to_file' || tool === 'replace_file_content') {
      return { any: true, extreme: false, reason: 'File modification' };
    }

    return { any: false, extreme: false };
  }
}
