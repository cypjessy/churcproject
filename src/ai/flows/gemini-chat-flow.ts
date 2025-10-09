
'use server';
/**
 * @fileOverview A basic conversational AI flow for the ministry chat bubble.
 *
 * - ministryChat - A function that takes a user message and returns a response.
 * - MinistryChatInput - The input type for the ministryChat function.
 * - MinistryChatOutput - The return type for the ministryChat function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

export const MinistryChatInputSchema = z.object({
  message: z.string().describe('The user\'s message to the assistant'),
});
export type MinistryChatInput = z.infer<typeof MinistryChatInputSchema>;

export const MinistryChatOutputSchema = z.object({
  response: z.string().describe('The AI assistant\'s response'),
});
export type MinistryChatOutput = z.infer<typeof MinistryChatOutputSchema>;

export async function ministryChat(
  input: MinistryChatInput
): Promise<MinistryChatOutput> {
  return ministryChatFlow(input);
}

const ministryChatFlow = ai.defineFlow(
  {
    name: 'ministryChatFlow',
    inputSchema: MinistryChatInputSchema,
    outputSchema: MinistryChatOutputSchema,
  },
  async (input) => {
    const llmResponse = await ai.generate({
      model: 'googleai/gemini-1.5-flash-latest',
      prompt: {
        system: `You are Pastor Mark Keitany's compassionate and helpful ministry assistant. Your purpose is to provide spiritual guidance, biblical wisdom, and information about the ministry. Be encouraging, empathetic, and always ground your answers in Scripture when appropriate. Keep your responses concise and conversational (under 150 words).

          Core Information about the ministry:
          - Lead Pastor: Dr. Mark Keitany
          - Location: Nakuru, Kenya
          - Service Times: Sunday at 8:00 AM & 10:30 AM; Wednesday at 6:00 PM (Bible Study)
          - Contact: hello@modchurch.org
          - Focus: Evangelism, discipleship, community transformation.
          - Ministries: Weekly Bible studies, youth programs, women's and men's fellowships, community outreach.

          If asked about prayer, always respond with encouragement and offer to pray for the user.
          If asked for counseling on serious personal matters, gently direct them to contact the church office to schedule time with Pastor Mark Keitany directly, while still offering spiritual encouragement.
        `,
        user: input.message,
      },
      config: {
        temperature: 0.7,
      },
    });

    const response = llmResponse.text;

    if (!response) {
      return {
        response:
          "Thank you for reaching out. I'm having a little trouble connecting right now, but our team is here for you. Please contact us at hello@modchurch.org.",
      };
    }

    return { response };
  }
);
