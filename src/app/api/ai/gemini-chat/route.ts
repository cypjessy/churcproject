
import { NextResponse } from 'next/server';
import { geminiChat, GeminiChatInput } from '@/ai/flows/gemini-chat-flow';

export async function POST(request: Request) {
  try {
    const body: GeminiChatInput = await request.json();
    if (!body.message) {
      return NextResponse.json({ error: 'Message is required.' }, { status: 400 });
    }
    const result = await geminiChat(body);
    return NextResponse.json({ response: result.response });
  } catch (error: any) {
    console.error('Error in gemini-chat API route:', error);
    return NextResponse.json(
      { error: error.message || 'An unexpected error occurred.' },
      { status: 500 }
    );
  }
}
