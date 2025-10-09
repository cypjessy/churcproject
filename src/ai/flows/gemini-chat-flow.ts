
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
  context: z.string().optional().describe('The overall context or persona for the AI assistant.'),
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
      prompt: `${input.context || ''}\n\nUser: ${input.message}\nAssistant:`,
      config: {
        maxOutputTokens: 300,
        temperature: 0.7,
      },
    });

    return { response: output! };
  }
);
