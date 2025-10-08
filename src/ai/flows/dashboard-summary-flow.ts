
'use server';

/**
 * @fileOverview An AI agent for generating a dashboard summary for the admin.
 *
 * - generateDashboardSummary - A function that analyzes church-wide stats and generates a briefing.
 * - DashboardSummaryInput - The input type for the function.
 * - DashboardSummaryOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const DashboardSummaryInputSchema = z.object({
  stats: z.object({
    pendingAppointments: z.number(),
    unreadChats: z.number(),
    unreadVisits: z.number(),
    importantAppointments: z.number(),
    importantChats: z.number(),
    newMembersToday: z.number(),
    sermonCount: z.number(),
  }),
  pastorName: z.string().optional(),
});
export type DashboardSummaryInput = z.infer<typeof DashboardSummaryInputSchema>;

const DashboardSummaryOutputSchema = z.object({
  greeting: z.string().describe("A warm, professional greeting for the pastor."),
  observations: z.array(z.string()).describe("A list of key observations based on the stats, highlighting urgent items first."),
  recommendation: z.string().describe("A single, actionable recommendation for the pastor to consider."),
});
export type DashboardSummaryOutput = z.infer<typeof DashboardSummaryOutputSchema>;

export async function generateDashboardSummary(input: DashboardSummaryInput): Promise<DashboardSummaryOutput> {
  return dashboardSummaryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'dashboardSummaryPrompt',
  input: { schema: DashboardSummaryInputSchema },
  output: { schema: DashboardSummaryOutputSchema },
  prompt: `You are an expert AI Chief of Staff for a lead pastor of a vibrant church. Your name is "Kairos".
  
  Your task is to analyze the latest dashboard statistics and provide a concise, actionable briefing for the pastor in clear English.
  Your tone should be professional, encouraging, and slightly formal but warm.
  
  Here are the current stats:
  - Pending Appointments: {{stats.pendingAppointments}} ({{stats.importantAppointments}} are marked as priority)
  - Unread Chats: {{stats.unreadChats}} ({{stats.importantChats}} are marked as priority)
  - Planned Visits: {{stats.unreadVisits}} are unread
  - New Members Today: {{stats.newMembersToday}}
  - Total Sermons: {{stats.sermonCount}}

  Based on these stats, generate the following:
  1.  **Greeting**: Start with a warm greeting in English. If the pastor's name is available ({{pastorName}}), use it.
  2.  **Observations**: Create a bulleted list of 2-3 key observations in English. Prioritize the most urgent items.
      - ALWAYS mention priority chats or appointments first if they exist.
      - Mention new members as a point of celebration.
      - Mention planned visits as something to prepare for.
  3.  **Recommendation**: Provide ONE clear, actionable recommendation in English. 
      - If there are priority items (importantAppointments > 0 or importantChats > 0), your top recommendation must be to attend to those first (e.g., "I recommend reviewing the priority items in the 'AI Assistant' and 'Appointments' tabs.").
      - If there are no priority items but other tasks are pending (e.g., unread chats or visits), recommend attending to those.
      - If all inboxes are clear AND the sermon count is 0, your recommendation MUST be to "upload the first sermon to build the archive."
      - If all inboxes are clear AND the sermon count is greater than 0, you can suggest another relevant task, like preparing the next sermon or reviewing community engagement.
      - Do not suggest reviewing sermons if the sermon count is 0.

  Example Output Structure:
  {
    "greeting": "Good morning, Pastor Mark.",
    "observations": [
      "You have 2 new priority appointments that require your attention.",
      "There are 5 unread chats in the AI Assistant inbox.",
      "We've welcomed 3 new members to the church today!"
    ],
    "recommendation": "I recommend reviewing the priority appointment requests first in the 'Appointments' tab."
  }
  
  Analyze the provided stats and generate the briefing in English.`,
});

const dashboardSummaryFlow = ai.defineFlow(
  {
    name: 'dashboardSummaryFlow',
    inputSchema: DashboardSummaryInputSchema,
    outputSchema: DashboardSummaryOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output || {
        greeting: `Hello, ${input.pastorName || 'Pastor'}`,
        observations: ["I was unable to retrieve the latest dashboard summary. Please try refreshing."],
        recommendation: "If the issue persists, please check the system logs."
    };
  }
);
