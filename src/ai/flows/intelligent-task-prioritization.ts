'use server';
/**
 * @fileOverview Dynamically suggests task priorities based on urgency, dependencies, and user input.
 *
 * - prioritizeTasks - A function that handles the task prioritization process.
 * - PrioritizeTasksInput - The input type for the prioritizeTasks function.
 * - PrioritizeTasksOutput - The return type for the prioritizeTasks function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PrioritizeTasksInputSchema = z.object({
  tasks: z.array(
    z.object({
      id: z.string(),
      title: z.string().describe('The title of the task.'),
      description: z.string().describe('A detailed description of the task.'),
      dueDate: z.string().describe('The due date of the task (ISO format).'),
      priority: z.enum(['high', 'medium', 'low']).optional().describe('The current priority of the task.'),
      dependencies: z.array(z.string()).optional().describe('A list of task IDs that this task depends on.'),
      userInput: z.string().optional().describe('Any additional user input or notes about the task.'),
    })
  ).describe('A list of tasks to prioritize.'),
});
export type PrioritizeTasksInput = z.infer<typeof PrioritizeTasksInputSchema>;

const PrioritizeTasksOutputSchema = z.array(
  z.object({
    id: z.string(),
    priority: z.enum(['high', 'medium', 'low']).describe('The suggested priority of the task.'),
    reason: z.string().describe('The reason for the suggested priority.'),
  })
);
export type PrioritizeTasksOutput = z.infer<typeof PrioritizeTasksOutputSchema>;

export async function prioritizeTasks(input: PrioritizeTasksInput): Promise<PrioritizeTasksOutput> {
  return prioritizeTasksFlow(input);
}

const prioritizeTasksPrompt = ai.definePrompt({
  name: 'prioritizeTasksPrompt',
  input: {schema: PrioritizeTasksInputSchema},
  output: {schema: PrioritizeTasksOutputSchema},
  prompt: `You are an AI task prioritization assistant. Given a list of tasks, your job is to suggest a priority for each task based on its due date, dependencies, and user input.

Prioritize tasks considering these factors:
- **Urgency**: Tasks with closer due dates should have higher priority.
- **Dependencies**: Tasks that are dependencies for other tasks should have higher priority.
- **User Input**: User input should be taken into account when determining priority.

Here are the tasks:

{{#each tasks}}
Task ID: {{id}}
Title: {{title}}
Description: {{description}}
Due Date: {{dueDate}}
Priority: {{priority}}
Dependencies: {{dependencies}}
User Input: {{userInput}}

---
{{/each}}

For each task, provide a suggested priority (high, medium, or low) and a brief reason for the suggestion. Return the output in JSON format.
`, // eslint-disable-line max-len
});

const prioritizeTasksFlow = ai.defineFlow(
  {
    name: 'prioritizeTasksFlow',
    inputSchema: PrioritizeTasksInputSchema,
    outputSchema: PrioritizeTasksOutputSchema,
  },
  async input => {
    const {output} = await prioritizeTasksPrompt(input);
    return output!;
  }
);
