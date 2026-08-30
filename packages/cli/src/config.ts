import fs from 'fs';
import path from 'path';
import { AtlasConfig } from '@atlas/core';

export function loadConfig(options: { model?: string; provider?: string } = {}): AtlasConfig {
  const defaultConfig: AtlasConfig = {
    model: 'claude-sonnet-4-20250514',
    provider: 'anthropic',
    maxIterations: 25,
    maxTokens: 4096,
    temperature: 0.0,
    permissionMode: 'auto',
    atlasHome: path.join(process.env.HOME || process.cwd(), '.atlas'),
    projectRoot: process.cwd()
  };

  const globalConfigPath = path.join(defaultConfig.atlasHome, 'config.yaml');
  const projectConfigPath = path.join(process.cwd(), '.atlas', 'config.yaml');

  const config: AtlasConfig = { ...defaultConfig };

  if (fs.existsSync(globalConfigPath)) {
    // load global overrides
  }
  
  if (fs.existsSync(projectConfigPath)) {
    // load project overrides
  }

  if (process.env.ATLAS_MODEL) config.model = process.env.ATLAS_MODEL;
  if (process.env.ATLAS_PROVIDER) config.provider = process.env.ATLAS_PROVIDER;
  if (process.env.ATLAS_PERMISSION_MODE) {
    config.permissionMode = process.env.ATLAS_PERMISSION_MODE as 'ask' | 'auto' | 'full';
  }

  if (options.model) config.model = options.model;
  if (options.provider) config.provider = options.provider;

  return config;
}
