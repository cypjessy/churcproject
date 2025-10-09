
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


async function ministryChatFlow(input: MinistryChatInput): Promise<MinistryChatOutput> {
    try {
        const responseText = await ai.generateContent(input.message, knowledgeBase);
        return { response: responseText };
    } catch(e: any) {
        console.error("Error in ministryChatFlow:", e);
        // We can decide on a more specific error response if needed
        return { response: "I'm sorry, I'm facing a technical difficulty and cannot respond right now." };
    }
}


export async function ministryChat(input: MinistryChatInput): Promise<MinistryChatOutput> {
    const validatedInput = MinistryChatInputSchema.parse(input);
    return await ministryChatFlow(validatedInput);
}
