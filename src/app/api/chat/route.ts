
'use server';

import { NextResponse } from 'next/server';
import { ai } from '@/ai/genkit';
import { getServiceTimes, getContactInfo, getUpcomingEvents, getRecentSermons } from '@/ai/tools/church-info';

export async function POST(request: Request) {
  try {
    const { message } = await request.json();

    if (!message) {
      return NextResponse.json({ 
        response: "Peace be with you! Thank you for reaching out. How can I support you spiritually today?" 
      });
    }

    const { output } = await ai.generate({
      prompt: message,
      model: 'googleai/gemini-2.5-flash',
      tools: [getServiceTimes, getContactInfo, getUpcomingEvents, getRecentSermons],
      system: `You are Pastor Mark Keitany's ministry assistant. Provide spiritual guidance, biblical wisdom, and information about the ministry. Be compassionate, encouraging, and grounded in Scripture.

      If the user asks for information that your tools can provide, you MUST use them.
      - Use getServiceTimes for questions about when and where services are held.
      - Use getContactInfo for questions about phone numbers or email addresses.
      - Use getUpcomingEvents for questions about future church events.
      - Use getRecentSermons for questions about recent messages.

      Keep responses concise and helpful.`,
    });

    return NextResponse.json({ 
      response: output || "I am sorry, I am having trouble connecting right now. Please try again in a moment."
    });

  } catch (error: any) {
    console.error('Chat API Error:', error);
    return NextResponse.json(
      { response: "I am currently unable to process this request. Please try again later." },
      { status: 500 }
    );
  }
}
