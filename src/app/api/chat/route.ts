
import { NextRequest, NextResponse } from 'next/server';
import { ministryChat, MinistryChatInputSchema } from '@/ai/flows/gemini-chat-flow';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        
        // Validate input using Zod schema
        const validation = MinistryChatInputSchema.safeParse(body);

        if (!validation.success) {
             return NextResponse.json(
                { response: "Invalid input. Message cannot be empty." },
                { status: 400 }
            );
        }

        const input = validation.data;
        const result = await ministryChat(input);
        
        return NextResponse.json(result);

    } catch (error: any) {
        console.error('Error in chat API route:', error);

        // Check for JSON parsing errors
        if (error instanceof SyntaxError) {
             return NextResponse.json({ response: "Invalid request body." }, { status: 400 });
        }
        
        return NextResponse.json(
            { response: "An unexpected error occurred. Please try again later." },
            { status: 500 }
        );
    }
}
