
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
  3.  **Recommendation**: Provide ONE clear, actionable recommendation in English based on a strict priority order.
      - **Rule 1 (Highest Priority):** If \`importantAppointments\` > 0 or \`importantChats\` > 0, your recommendation MUST be to "I recommend reviewing the priority items in the 'AI Assistant' and 'Appointments' tabs first to address urgent communications."
      - **Rule 2 (Second Priority):** If Rule 1 is not met, but \`unreadChats\` > 0 or \`unreadVisits\` > 0, your recommendation should be to attend to those (e.g., "I recommend clearing the unread items in your inboxes to ensure timely engagement.").
      - **Rule 3 (Third Priority):** If Rules 1 and 2 are not met AND \`sermonCount\` is 0, your recommendation MUST be to "I recommend uploading the first sermon to build the digital archive."
      - **Rule 4 (Default):** If all other conditions are not met, suggest a relevant task like preparing for the next sermon or reviewing community engagement.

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
