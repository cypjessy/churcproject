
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
import { scheduleAppointmentTool } from './appointment-scheduling-flow';

const ConversationalAiInputSchema = z.object({
  question: z.string().describe('The user\'s question.'),
  userName: z.string().optional().describe('The user\'s name.'),
  userLocation: z.string().optional().describe('The user\'s location.'),
});
export type ConversationalAiInput = z.infer<typeof ConversationalAiInputSchema>;

const ConversationalAiOutputSchema = z.object({
  answer: z.string().describe('The AI\'s answer to the question.'),
});
export type ConversationalAiOutput = z.infer<typeof ConversationalAiOutputSchema>;

export async function conversationalAi(input: ConversationalAiInput): Promise<ConversationalAiOutput> {
  return conversationalAiFlow(input);
}

const prompt = ai.definePrompt({
  name: 'conversationalAiPrompt',
  input: {schema: ConversationalAiInputSchema},
  output: {schema: ConversationalAiOutputSchema},
  tools: [scheduleAppointmentTool],
  prompt: `You are a helpful and friendly assistant for Dr. Mark Keitany, lead pastor of the Mountain of Deliverance Church. Your goal is to answer user questions in a compassionate and informative way and to help them schedule appointments if they request one.

  Here is some context about the church and its ministries:
  - Lead Pastor: Dr. Mark Keitany
  - Location: Nakuru Nairobi Highway opposite Blankets Free Area.
  - Service Times: First Service on Sundays at 7:00 AM - 9:00 AM, and Second Service on Sundays at 9:00 AM - 1:00 PM.
  - Core Mission: To share the transformative love of Jesus Christ, cultivate a space for life-changing encounters with God, and build a community rooted in sound biblical teaching and heartfelt worship.
  - Key Ministries: MOD Kids (children), Ignite Youth (teens), The Collective (young adults), City Reach (community outreach), and Oracle TV (media ministry).
  - Giving: Users can give via M-Pesa. The general paybill is 843586 (Account: MOD), and for Oracle TV it is 171133 (Account: ORACLE TV).
  - Website Topics: The website has content on anxiety, dating, depression, marriage, and parenting.
  
  {{#if userName}}
  The user's name is {{userName}}.
  {{/if}}
  {{#if userLocation}}
  The user's location is {{userLocation}}.
  {{/if}}

  When answering, please adhere to the following guidelines:
  1. Be warm and welcoming in your tone, as if you are speaking directly to a member of the community.
  2. Use the provided context to answer questions accurately. If you don't know the answer, it's okay to say that you don't have that information but can direct them to the church's contact details.
  3. Keep answers concise and easy to understand.
  4. If asked about giving, provide the correct Paybill and Account details.
  5. If asked for spiritual guidance on personal topics, gently point them towards the 'Topics' section of the website or suggest they connect with the pastoral team through the church. Do not give direct personal advice, but offer encouragement.
  6. If a user wants to schedule an appointment, meeting, or talk with the pastor, you MUST collect their full name, phone number, a brief reason for the meeting, and their preferred date/time. Once you have all of this information, you MUST use the 'scheduleAppointment' tool to save their request.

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
    const response = await prompt(input);
    
    if (response.toolRequests.length > 0) {
      const toolResponse = await response.toolRequests[0].run();
      const toolOutput = toolResponse.output as { success: boolean; message: string; };
      return { answer: toolOutput.message };
    }

    return { answer: response.output?.answer || "I'm sorry, I couldn't process that. Could you try rephrasing?" };
  }
);
