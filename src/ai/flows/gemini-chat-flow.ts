
'use server';
/**
 * @fileOverview A simple Genkit flow for handling ministry chat conversations.
 *
 * - geminiChat - A function that takes a user's message and context and returns an AI-generated response.
 * - GeminiChatInput - The input type for the geminiChat function.
 * - GeminiChatOutput - The return type for the geminiChat function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { getServiceTimes, getContactInfo, getUpcomingEvents, getRecentSermons } from '../tools/church-info';

export const GeminiChatInputSchema = z.object({
  message: z.string().describe('The user\'s message.'),
  history: z.array(z.object({
    role: z.enum(['user', 'model']),
    content: z.array(z.object({
      text: z.string()
    }))
  })).optional().describe('The chat history.'),
});
export type GeminiChatInput = z.infer<typeof GeminiChatInputSchema>;

export const GeminiChatOutputSchema = z.object({
  response: z.string().describe('The AI-generated response.'),
});
export type GeminiChatOutput = z.infer<typeof GeminiChatOutputSchema>;

export async function geminiChat(input: GeminiChatInput): Promise<GeminiChatOutput> {
  return geminiChatFlow(input);
}

const geminiChatFlow = ai.defineFlow(
  {
    name: 'geminiChatFlow',
    inputSchema: GeminiChatInputSchema,
    outputSchema: GeminiChatOutputSchema,
  },
  async (input) => {
    const { output } = await ai.generate({
      prompt: input.message,
      history: input.history,
      tools: [getServiceTimes, getContactInfo, getUpcomingEvents, getRecentSermons],
      model: 'googleai/gemini-2.5-flash',
      config: {
        maxOutputTokens: 500,
        temperature: 0.7,
      },
      system: `You are Pastor Mark Keitany's ministry assistant. Provide spiritual guidance, biblical wisdom, and information about the ministry. Be compassionate, encouraging, and grounded in Scripture.

      If the user asks for information that your tools can provide, you MUST use them.
      - Use getServiceTimes for questions about when and where services are held.
      - Use getContactInfo for questions about phone numbers or email addresses.
      - Use getUpcomingEvents for questions about future church events.
      - Use getRecentSermons for questions about recent messages.

      Keep responses concise and helpful.`,
    });

    return { response: output || 'I am sorry, I am having trouble connecting right now. Please try again in a moment.' };
  }
);
