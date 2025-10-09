
import { ministryChat, MinistryChatInputSchema } from '@/ai/flows/gemini-chat-flow';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const validatedInput = MinistryChatInputSchema.safeParse(body);
    if (!validatedInput.success) {
      return NextResponse.json(
        {
          error: 'Invalid input',
          details: validatedInput.error.format(),
        },
        { status: 400 }
      );
    }

    const output = await ministryChat(validatedInput.data);

    return NextResponse.json(output);
  } catch (error: any) {
    console.error('AI Chat API Error:', error);
    const errorMessage = error.message || 'An unexpected error occurred';
    return NextResponse.json(
      { error: 'AI flow execution failed', details: errorMessage },
      { status: 500 }
    );
  }
}
