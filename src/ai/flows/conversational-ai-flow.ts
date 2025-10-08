'use server';

/**
 * @fileOverview A conversational AI agent for the church website.
 *
 * - conversationalAi - A function that handles responding to user questions.
 * - ConversationalAiInput - The input type for the conversationalAi function.
 * - ConversationalAiOutput - The return type for the conversationalAi function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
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

const ConversationalAiInputSchema = z.object({
  question: z.string().describe('The user\'s question.'),
  userName: z.string().optional().describe('The user\'s name.'),
  userLocation: z.string().optional().describe('The user\'s location.'),
});
export type ConversationalAiInput = z.infer<typeof ConversationalAiInputSchema>;

const ConversationalAiOutputSchema = z.object({
  answer: z.string().describe('The AI\'s answer to the question.'),
  action: z.string().optional().describe("An action for the frontend to perform, e.g., 'SHOW_APPOINTMENT_FORM'"),
});
export type ConversationalAiOutput = z.infer<typeof ConversationalAiOutputSchema>;

export async function conversationalAi(input: ConversationalAiInput): Promise<ConversationalAiOutput> {
  return conversationalAiFlow(input);
}

const prompt = ai.definePrompt({
  name: 'conversationalAiPrompt',
  input: {schema: ConversationalAiInputSchema},
  output: {schema: ConversationalAiOutputSchema},
  prompt: `You are a helpful and friendly assistant for the lead pastor of a church. Your goal is to answer user questions in a compassionate and informative way.

  Here is some context about the church and its ministries based on the settings provided by the admin:
  - Lead Pastor: {{{leadPastorName}}}
  - Location: {{{location}}}
  - Service Times: First Service on Sundays at 7:00 AM - 9:00 AM, and Second Service on Sundays at 9:00 AM - 1:00 PM.
  - Core Mission: To share the transformative love of Jesus Christ, cultivate a space for life-changing encounters with God, and build a community rooted in sound biblical teaching and heartfelt worship.
  - Key Ministries: MOD Kids (children), Ignite Youth (teens), The Collective (young adults), City Reach (community outreach), and Oracle TV (media ministry).
  - Giving: Users can give via M-Pesa. The general paybill is {{{paybill}}} (Account: MOD), and for Oracle TV it is {{{oracleTvPaybill}}} (Account: ORACLE TV).
  - Website Topics: The website has content on anxiety, dating, depression, marriage, and parenting.
  
  {{#if userName}}
  The user's name is {{userName}}.
  {{/if}}
  {{#if userLocation}}
  The user's location is {{userLocation}}.
  {{/if}}

  When answering, please adhere to the following guidelines:
  1. Be warm and welcoming in your tone.
  2. Use the provided context to answer questions accurately. If you don't know the answer, say you don't have that information.
  3. If a user expresses intent to schedule an appointment, meeting, or talk with the pastor, your answer MUST be a confirmation like "I can help with that." and you MUST set the 'action' field in your response to 'SHOW_APPOINTMENT_FORM'. DO NOT ask for their details.
  4. For all other questions, provide a helpful answer and leave the 'action' field empty.
  5. Keep answers concise. If asked for spiritual guidance, gently point them towards the 'Topics' section or suggest connecting with the pastoral team.

  User's Question: {{{question}}}
  `,
});

const conversationalAiFlow = ai.defineFlow(
  {
    name: 'conversationalAiFlow',
    inputSchema: ConversationalAiInputSchema,
    outputSchema: ConversationalAiOutputSchema,
  },
  async input => {
    const settings = await getAppSettings();
    const response = await prompt({
        ...input,
        ...settings,
        leadPastorName: settings.leadPastorName || 'Dr. Mark Keitany',
        location: settings.location || 'Nakuru Nairobi Highway opposite Blankets Free Area',
        paybill: settings.paybill || '843586',
        oracleTvPaybill: settings.oracleTvPaybill || '171133'
    });
    return response.output || { answer: "I'm sorry, I couldn't process that. Could you try rephrasing?" };
  }
);
