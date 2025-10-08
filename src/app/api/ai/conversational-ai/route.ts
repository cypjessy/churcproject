
import { NextResponse } from 'next/server';
import { conversationalAi, ConversationalAiInput } from '@/ai/flows/conversational-ai-flow';

export async function POST(request: Request) {
  try {
    const body: ConversationalAiInput = await request.json();
    const result = await conversationalAi(body);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Error in conversational-ai API route:', error);
    return NextResponse.json(
      { error: error.message || 'An unexpected error occurred.' },
      { status: 500 }
    );
  }
}
