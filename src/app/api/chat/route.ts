
import { NextResponse } from 'next/server';
import { generateGeminiResponse } from '@/lib/gemini';
import { ABOUT_US, SERVICE_TIMES } from '@/lib/placeholder-data';
import * as z from 'zod';

const knowledgeBase = `
  Pastor: ${ABOUT_US.pastorName} (${ABOUT_US.pastorTitle})
  Location: Nakuru Nairobi Highway opposite Blankets Free Area, Nakuru, Kenya.
  Contact Phone: +254 722 656906
  Contact Email: hello@modchurch.org
  Service Times:
  ${SERVICE_TIMES.map(s => `- ${s.name}: ${s.time}`).join('\n  ')}
  Common Questions:
  - Prayer Requests: You can submit a prayer request by emailing hello@modchurch.org. The pastoral team will pray for you.
  - Bible Study: Our weekly Bible studies, called Empowerment & Holy Communion, are on Mondays from 5:00 PM to 6:30 PM.
`;

const chatRequestSchema = z.object({
  message: z.string().min(1, "Message cannot be empty.").max(1000, "Message is too long."),
});

export async function POST(req: Request) {
  console.log("Chat API Request received", { timestamp: new Date().toISOString() });
  
  try {
    const body = await req.json();
    const validation = chatRequestSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({ response: 'Invalid request body.' }, { status: 400 });
    }

    const { message } = validation.data;

    // Sanitize or validate message further if needed
    if (message.includes('<') || message.includes('>')) {
        return NextResponse.json({ response: 'Message contains invalid characters.' }, { status: 400 });
    }
    
    const aiResponse = await generateGeminiResponse(message, knowledgeBase);
    return NextResponse.json({ response: aiResponse });

  } catch (error: any) {
    console.error('Chat API Error:', error);
    return NextResponse.json({ response: "I'm having trouble connecting right now. Please try again in a moment." }, { status: 500 });
  }
}
