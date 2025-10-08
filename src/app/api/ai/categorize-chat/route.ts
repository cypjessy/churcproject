
import { NextResponse } from 'next/server';
import { categorizeChat, ChatCategorizationInput } from '@/ai/flows/chat-categorization-flow';

export async function POST(request: Request) {
  try {
    const body: ChatCategorizationInput = await request.json();
    const result = await categorizeChat(body);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Error in categorize-chat API route:', error);
    return NextResponse.json(
      { error: error.message || 'An unexpected error occurred.' },
      { status: 500 }
    );
  }
}
