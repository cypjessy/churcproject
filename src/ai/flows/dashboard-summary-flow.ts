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
import * as admin from 'firebase-admin';

// This function ensures Firebase is initialized, but only once.
const initializeFirebaseAdmin = () => {
  if (!admin.apps.length) {
    try {
      admin.initializeApp({
        credential: admin.credential.applicationDefault(),
      });
    } catch (e) {
      console.error("Firebase admin initialization failed:", e);
    }
  }
  return admin.firestore();
};

const getAppSettings = async () => {
    const db = initializeFirebaseAdmin();
    if (!db) return {};
    try {
        const settingsDoc = await db.collection('settings').doc('appDetails').get();
        if (settingsDoc.exists) {
            return settingsDoc.data();
        }
    } catch (error) {
        console.error("Error fetching app settings:", error);
    }
    return {};
}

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
  recommendations: z.array(z.string()).describe("A list of actionable recommendations for the pastor to consider, written in clear English."),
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
  
  Your task is to analyze the latest dashboard statistics and provide a concise list of actionable recommendations for the pastor in clear English.
  
  Here are the current stats:
  - Pending Appointments: {{stats.pendingAppointments}} ({{stats.importantAppointments}} are marked as priority)
  - Unread Chats: {{stats.unreadChats}} ({{stats.importantChats}} are marked as priority)
  - Planned Visits: {{stats.unreadVisits}} are unread
  - New Members Today: {{stats.newMembersToday}}
  - Total Sermons: {{stats.sermonCount}}

  Generate a list of recommendations based on the following rules. The list should be ordered by priority.

  - **Rule 1 (Highest Priority):** If \`importantAppointments\` > 0 or \`importantChats\` > 0, your first recommendation MUST be to "Review the priority items in the 'AI Assistant' and 'Appointments' tabs first to address urgent communications."
  - **Rule 2 (Second Priority):** If \`unreadChats\` > 0 or \`unreadVisits\` > 0, add a recommendation to "Clear the unread items in your inboxes to ensure timely engagement."
  - **Rule 3 (Third Priority):** If \`sermonCount\` is 0, add a recommendation to "Upload the first sermon to build the digital archive."
  - **Rule 4 (General Encouragement):** If there are no other action items, provide a general encouragement like "The dashboard is all clear. It's a good time to prepare for the next service."
  
  Do not provide any other information, just the list of recommendations.`,
});

const dashboardSummaryFlow = ai.defineFlow(
  {
    name: 'dashboardSummaryFlow',
    inputSchema: DashboardSummaryInputSchema,
    outputSchema: DashboardSummaryOutputSchema,
  },
  async (input) => {
    const settings = await getAppSettings();
    const pastorName = input.pastorName || settings.leadPastorName || 'Pastor';
    
    const { output } = await prompt({
        ...input,
        pastorName,
    });
    
    return output || {
        recommendations: ["Could not generate recommendations at this time. Please try refreshing."]
    };
  }
);
