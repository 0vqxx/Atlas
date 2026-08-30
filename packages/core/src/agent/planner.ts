export interface TaskPlan {
  steps: TaskStep[];
}

export interface TaskStep {
  description: string;
  expectedTools: string[];
  verificationCriteria: string;
}

export class Planner {
  async planTask(description: string, _context?: string): Promise<TaskPlan> {
    return {
      steps: [
        {
          description: `Analyze task: ${description}`,
          expectedTools: ['read_file', 'list_directory'],
          verificationCriteria: 'Understanding of the required changes'
        },
        {
          description: 'Execute changes',
          expectedTools: ['write_file', 'terminal'],
          verificationCriteria: 'Changes applied without errors'
        }
      ]
    };
  }

  async replan(plan: TaskPlan, _failedStep?: number, _error?: string): Promise<TaskPlan> {
    return plan;
  }
}
