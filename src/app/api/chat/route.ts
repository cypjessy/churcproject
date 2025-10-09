'use server';

import { NextResponse } from 'next/server';
import { z } from 'zod';
import { SERVICE_TIMES, ABOUT_US } from '@/lib/placeholder-data';

const chatRequestSchema = z.object({
  message: z.string().min(1).max(1000),
});

// A simple keyword-based response system
const getCodedResponse = (message: string): string => {
  const lowerCaseMessage = message.toLowerCase();

  // Log the request for monitoring
  console.log("Chat API Request:", { message, timestamp: new Date().toISOString() });

  if (lowerCaseMessage.includes('service') || lowerCaseMessage.includes('time')) {
    const serviceTimes = SERVICE_TIMES.map(s => `- ${s.name}: ${s.time}`).join('\n  ');
    return `Of course! Here are our service times:\n\n${serviceTimes}`;
  }

  if (lowerCaseMessage.includes('location') || lowerCaseMessage.includes('address') || lowerCaseMessage.includes('where')) {
    return `You can find us at:\n\nNakuru Nairobi Highway opposite Blankets Free Area, Nakuru, Kenya. We look forward to welcoming you!`;
  }

  if (lowerCaseMessage.includes('contact') || lowerCaseMessage.includes('phone') || lowerCaseMessage.includes('email')) {
    return `You can reach us via:\n\n- Phone: +254 722 656906\n- Email: hello@modchurch.org\n\nWe'd love to hear from you.`;
  }
  
  if (lowerCaseMessage.includes('pastor')) {
      return `Our lead pastor is ${ABOUT_US.pastorName}. If you need personal counseling, please contact the church office at hello@modchurch.org to inquire about his availability.`;
  }

  if (lowerCaseMessage.includes('give') || lowerCaseMessage.includes('offering') || lowerCaseMessage.includes('tithe') || lowerCaseMessage.includes('partner')) {
      return `Thank you for your heart to give! You can partner with us by clicking the "Partner With Us" button on the homepage for secure online giving details.`;
  }
  
  if (lowerCaseMessage.includes('join') || lowerCaseMessage.includes('member') || lowerCaseMessage.includes('register')) {
      return `We'd love for you to join our family! You can officially register as a member by visiting the 'Register' page from the main menu.`;
  }

  // Default response if no keywords match
  return "Thank you for your message. You can ask me about service times, location, or how to contact us. For more detailed questions, please email us at hello@modchurch.org.";
};

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validation = chatRequestSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({ response: 'Invalid request.' }, { status: 400 });
    }

    const { message } = validation.data;
    const response = getCodedResponse(message);

    // Simulate a small delay to make it feel interactive
    await new Promise(resolve => setTimeout(resolve, 300));

    return NextResponse.json({ response });

  } catch (error) {
    console.error('Chat API Error:', error);
    return NextResponse.json({ response: "I'm having a bit of trouble at the moment. Please try again." }, { status: 500 });
  }
}
