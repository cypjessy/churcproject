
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
    
    const systemPrompt = `You are Pastor Mark Keitany's ministry assistant. Provide spiritual guidance, biblical wisdom, and information about the ministry. Be compassionate, encouraging, and grounded in Scripture.

Keep responses concise and helpful. You know the service times are Sundays at 8:00 AM & 10:30 AM and Wednesdays at 6:00 PM for Bible Study. The church is in Nakuru, Kenya. The contact phone is +254 722 656906 and email is hello@modchurch.org.`;

    const { output } = await ai.generate({
      prompt: `${systemPrompt}\n\nUser: ${input.message}\nAssistant:`,
      history: input.history,
      model: 'googleai/gemini-2.5-flash',
      config: {
        maxOutputTokens: 500,
        temperature: 0.7,
      },
    });

    return { response: output || 'I am sorry, I am having trouble connecting right now. Please try again in a moment.' };
  }
);
