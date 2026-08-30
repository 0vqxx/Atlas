import { promises as fs } from 'fs';
import path from 'path';

export interface SkillManifest {
  name: string;
  description: string;
  version: string;
  author: string;
  tags: string[];
}

export interface SkillContent {
  manifest: SkillManifest;
  instructions: string;
}

export class SkillsLoader {
  private globalPath: string;
  private localPath: string;

  constructor() {
    this.globalPath = path.join(process.env.HOME || process.cwd(), '.atlas', 'skills');
    this.localPath = path.join(process.cwd(), '.atlas', 'skills');
  }

  async discoverSkills(): Promise<SkillManifest[]> {
    const skills: SkillManifest[] = [];
    for (const p of [this.globalPath, this.localPath]) {
      try {
        const dirs = await fs.readdir(p, { withFileTypes: true });
        for (const dir of dirs) {
          if (dir.isDirectory()) {
            const manifestPath = path.join(p, dir.name, 'skill.yaml');
            try {
              const content = await fs.readFile(manifestPath, 'utf8');
              const manifest: any = {};
              content.split('\n').forEach(line => {
                const [k, ...v] = line.split(':');
                if (k && v.length) {
                  manifest[k.trim()] = v.join(':').trim().replace(/[[\]]/g, '').split(',').map(s=>s.trim());
                  if(manifest[k.trim()].length === 1) manifest[k.trim()] = manifest[k.trim()][0];
                }
              });
              skills.push({
                name: manifest.name || dir.name,
                description: manifest.description || '',
                version: manifest.version || '1.0.0',
                author: manifest.author || 'unknown',
                tags: Array.isArray(manifest.tags) ? manifest.tags : [],
              });
            } catch {}
          }
        }
      } catch {}
    }
    return skills;
  }

  async loadSkill(name: string): Promise<SkillContent | null> {
    for (const p of [this.localPath, this.globalPath]) {
      const skillDir = path.join(p, name);
      try {
        const manifestContent = await fs.readFile(path.join(skillDir, 'skill.yaml'), 'utf8');
        const instructions = await fs.readFile(path.join(skillDir, 'instructions.md'), 'utf8').catch(() => '');
        
        const manifest: any = { name };
        manifestContent.split('\n').forEach(line => {
          const [k, ...v] = line.split(':');
          if (k && v.length) {
            manifest[k.trim()] = v.join(':').trim();
          }
        });
        
        return {
          manifest: manifest as SkillManifest,
          instructions
        };
      } catch {}
    }
    return null;
  }
}

export { SkillsLoader as SkillLoader };
