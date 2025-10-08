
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
  recommendation: z.string().describe("A single, actionable recommendation for the pastor to consider, written in clear English."),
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
  
  Your task is to analyze the latest dashboard statistics and provide ONE concise, actionable recommendation for the pastor in clear English.
  
  Here are the current stats:
  - Pending Appointments: {{stats.pendingAppointments}} ({{stats.importantAppointments}} are marked as priority)
  - Unread Chats: {{stats.unreadChats}} ({{stats.importantChats}} are marked as priority)
  - Planned Visits: {{stats.unreadVisits}} are unread
  - New Members Today: {{stats.newMembersToday}}
  - Total Sermons: {{stats.sermonCount}}

  Generate ONE clear, actionable recommendation in clear English based on a strict priority order.

  - **Rule 1 (Highest Priority):** If \`importantAppointments\` > 0 or \`importantChats\` > 0, your recommendation MUST be to "Review the priority items in the 'AI Assistant' and 'Appointments' tabs first to address urgent communications."
  - **Rule 2 (Second Priority):** If Rule 1 is not met, but \`unreadChats\` > 0 or \`unreadVisits\` > 0, your recommendation MUST be to "Clear the unread items in your inboxes to ensure timely engagement."
  - **Rule 3 (Third Priority):** If Rules 1 and 2 are not met AND \`sermonCount\` is 0, your recommendation MUST be to "Upload the first sermon to build the digital archive."
  - **Rule 4 (Default):** If all other conditions are not met, your recommendation should be a general encouragement like "The dashboard is all clear. It's a good time to prepare for the next service."
  
  Do not provide any other information, just the single recommendation.`,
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
        recommendation: "Could not generate a recommendation at this time. Please try refreshing."
    };
  }
);
