// app/api/ai/categorize-chat/route.ts
import { NextResponse } from 'next/server';
import { categorizeChat, ChatCategorizationInput } from '@/ai/flows/chat-categorization-flow';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Validate input
    if (!body.firstMessage || typeof body.firstMessage !== 'string') {
      return NextResponse.json(
        { error: 'firstMessage is required and must be a string' },
        { status: 400 }
      );
    }

    const input: ChatCategorizationInput = {
      firstMessage: body.firstMessage.trim()
    };

    // Validate message length
    if (input.firstMessage.length === 0) {
      return NextResponse.json(
        { error: 'firstMessage cannot be empty' },
        { status: 400 }
      );
    }

    if (input.firstMessage.length > 1000) {
      return NextResponse.json(
        { error: 'firstMessage is too long' },
        { status: 400 }
      );
    }

    const result = await categorizeChat(input);
    
    return NextResponse.json(result);
    
  } catch (error: any) {
    console.error('Error in categorize-chat API route:', error);
    
    // Provide a safe fallback response instead of failing completely
    const fallbackResponse = {
      isImportant: false,
      confidence: 0.5,
      reason: 'Fallback categorization due to service error'
    };
    
    return NextResponse.json(fallbackResponse, { status: 200 });
    
    // Alternatively, if you want to return an error:
    // return NextResponse.json(
    //   { 
    //     error: 'Categorization service temporarily unavailable',
    //     fallback: fallbackResponse
    //   },
    //   { status: 503 }
    // );
  }
}