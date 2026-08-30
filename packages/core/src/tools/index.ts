import { ToolRegistry } from './registry.js';
import { readFileTool, writeFileTool, patchFileTool, listDirectoryTool, searchFilesTool } from './files.js';
import { gitStatusTool, gitDiffTool, gitLogTool, gitCommitTool, gitBranchTool } from './git.js';
import { grepSearchTool } from './search.js';
import { terminalTool } from './terminal.js';
import { webFetchTool } from './web.js';
import { registerBrowserAndDevTools } from './advanced.js';

export function createToolRegistry(): ToolRegistry {
  const registry = new ToolRegistry();

  registry.register(readFileTool);
  registry.register(writeFileTool);
  registry.register(patchFileTool);
  registry.register(listDirectoryTool);
  registry.register(searchFilesTool);

  registry.register(gitStatusTool);
  registry.register(gitDiffTool);
  registry.register(gitLogTool);
  registry.register(gitCommitTool);
  registry.register(gitBranchTool);

  registry.register(grepSearchTool);

  registry.register(terminalTool);

  registry.register(webFetchTool);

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
