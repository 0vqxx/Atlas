import { ToolDefinition, PermissionLevel, ToolCategory, ToolResult } from '../types.js';

export const webFetchTool: ToolDefinition = {
  name: 'web_fetch',
  description: 'Fetch URL content',
  parameters: {
    type: 'object',
    properties: {
      url: { type: 'string' }
    },
    required: ['url']
  },
  permission: PermissionLevel.Auto,
  category: ToolCategory.Web,
  handler: async (args): Promise<ToolResult> => {
    try {
      const response = await fetch(args.url as string);
      const text = await response.text();
      return { output: text, exitCode: 0 };
    } catch (err: any) {
      return { output: '', error: err.message, exitCode: 1 };
    }
  }
};
