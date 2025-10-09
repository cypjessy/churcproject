
import { NextResponse } from 'next/server';
import { geminiChat, GeminiChatInputSchema } from '@/ai/flows/gemini-chat-flow';
import { z } from 'zod';

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Validate the incoming request body
    const validation = GeminiChatInputSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid request body', details: validation.error.format() },
        { status: 400 }
      );
    }
    
    // Call the Genkit flow with the validated data
    const result = await geminiChat(validation.data);
    
    return NextResponse.json(result);

  } catch (error: any) {
    console.error('Error in gemini-chat API route:', error);
    
    // Provide a structured error response
    return NextResponse.json(
      { error: error.message || 'An unexpected error occurred while processing the chat.' },
      { status: 500 }
    );
  }
}
