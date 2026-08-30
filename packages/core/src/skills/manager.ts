import { SkillsLoader, SkillManifest } from './loader.js';
import { exec } from 'child_process';
import { promisify } from 'util';
const execAsync = promisify(exec);

export class SkillsManager {
  private loader = new SkillsLoader();

  async install(source: string): Promise<void> {
    if (source.startsWith('http') || source.startsWith('git@')) {
      await execAsync(`git clone ${source} ~/.atlas/skills/new-skill`);
    } else {
      await execAsync(`cp -r ${source} ~/.atlas/skills/`);
    }
  }

  async remove(name: string): Promise<void> {
    await execAsync(`rm -rf ~/.atlas/skills/${name}`);
  }

  async list(): Promise<SkillManifest[]> {
    return this.loader.discoverSkills();
  }

  async search(query: string): Promise<SkillManifest[]> {
    const skills = await this.list();
    const q = query.toLowerCase();
    return skills.filter(s => 
      s.name.toLowerCase().includes(q) || 
      s.description.toLowerCase().includes(q) ||
      s.tags.some(t => t.toLowerCase().includes(q))
    );
  }
}

export { SkillsManager as SkillManager };
