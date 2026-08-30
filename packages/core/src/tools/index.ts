import { ToolRegistry } from './registry.js';
import { readFileTool, writeFileTool, patchFileTool, listDirectoryTool, searchFilesTool } from './files.js';
import { gitStatusTool, gitDiffTool, gitLogTool, gitCommitTool, gitBranchTool } from './git.js';
import { grepSearchTool } from './search.js';
import { terminalTool } from './terminal.js';
import { webFetchTool } from './web.js';
import { registerBrowserAndDevTools } from './advanced.js';

export function createToolRegistry(): ToolRegistry {
  const registry = new ToolRegistry();

  // Files
  registry.register(readFileTool);
  registry.register(writeFileTool);
  registry.register(patchFileTool);
  registry.register(listDirectoryTool);
  registry.register(searchFilesTool);

  // Git
  registry.register(gitStatusTool);
  registry.register(gitDiffTool);
  registry.register(gitLogTool);
  registry.register(gitCommitTool);
  registry.register(gitBranchTool);

  // Search
  registry.register(grepSearchTool);

  // Terminal
  registry.register(terminalTool);

  // Web
  registry.register(webFetchTool);

  // Advanced & Automation
  registerBrowserAndDevTools(registry);

  return registry;
}

export { ToolRegistry } from './registry.js';
export { readFileTool, writeFileTool, patchFileTool, listDirectoryTool, searchFilesTool } from './files.js';
export { gitStatusTool, gitDiffTool, gitLogTool, gitCommitTool, gitBranchTool } from './git.js';
export { grepSearchTool } from './search.js';
export { terminalTool } from './terminal.js';
export { webFetchTool } from './web.js';
export { registerBrowserAndDevTools } from './advanced.js';
