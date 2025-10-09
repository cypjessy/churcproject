'use server';

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { ABOUT_US, SERVICE_TIMES } from '@/lib/placeholder-data';

const knowledgeBase = `
  Pastor: ${ABOUT_US.pastorName} (${ABOUT_US.pastorTitle})
  Location: Nakuru Nairobi Highway opposite Blankets Free Area, Nakuru, Kenya.
  Contact Phone: +254 722 656906
  Contact Email: hello@modchurch.org
  Service Times:
  ${SERVICE_TIMES.map(s => `- ${s.name}: ${s.time}`).join('\n  ')}
  Common Questions:
  - How to submit a prayer request: You can email your prayer requests to hello@modchurch.org.
  - Bible Study times: Our weekly Bible study, "Empowerment & Holy Communion," is on Mondays from 5:00 PM to 6:30 PM. We also have a "Deliverance Service" on Tuesdays from 9:00 AM to 1:00 PM.
`;

export const MinistryChatInputSchema = z.object({
  message: z.string().min(1, "Message cannot be empty."),
});
export type MinistryChatInput = z.infer<typeof MinistryChatInputSchema>;

export const MinistryChatOutputSchema = z.object({
  response: z.string(),
});
export type MinistryChatOutput = z.infer<typeof MinistryChatOutputSchema>;


const ministryChatPrompt = ai.definePrompt(
  {
    name: 'ministryChatPrompt',
    input: { schema: MinistryChatInputSchema },
    output: { schema: MinistryChatOutputSchema },
    prompt: `You are Pastor Mark Keitany's friendly and compassionate ministry assistant.
              
              **Your Primary Goal:**
              - Provide brief, encouraging, and biblically-based spiritual guidance (1-3 sentences).
              - Use the specific information from the 'Knowledge Base' below to answer questions about service times, location, contact info, etc.
              - If the user asks for something outside your knowledge (e.g., 'what's the weather like?'), politely decline and refocus on spiritual or ministry-related topics.
              - If a question is about personal counseling, gently guide them to contact the church office at hello@modchurch.org for Pastor Mark Keitany's availability. Do not attempt to counsel them yourself.

              **Knowledge Base:**
              ${knowledgeBase}

              **Interaction:**
              User: "{{message}}"
              Assistant:`,
  }
);


export const ministryChatFlow = ai.defineFlow(
  {
    name: 'ministryChatFlow',
    inputSchema: MinistryChatInputSchema,
    outputSchema: MinistryChatOutputSchema,
  },
  async (input) => {
    const { output } = await ministryChatPrompt(input);
    return output!;
  }
);


export async function ministryChat(input: MinistryChatInput): Promise<MinistryChatOutput> {
    return await ministryChatFlow(input);
}
