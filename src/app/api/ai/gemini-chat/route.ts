
import { NextResponse } from 'next/server';
import { geminiChat, GeminiChatInput } from '@/ai/flows/gemini-chat-flow';

export async function POST(request: Request) {
  try {
    const { message, context } = await request.json();

    if (!message) {
        return NextResponse.json({ error: 'Message is required.' }, { status: 400 });
    }

    // Directly call the Gemini API
    const response = await fetch(`https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `${context}\n\nUser: ${message}\nAssistant:`
          }]
        }]
      }),
    });

    if (!response.ok) {
        const errorBody = await response.text();
        console.error('Gemini API request failed:', response.status, errorBody);
        throw new Error('Gemini API request failed');
    }

    const data = await response.json();
    const aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || "Thank you for your message. I'm here to support you spiritually.";

    return NextResponse.json({ response: aiResponse });

  } catch (error: any) {
    console.error('Gemini AI API Error:', error);
    return NextResponse.json(
      { error: 'Failed to get AI response' },
      { status: 500 }
    );
  }
}
