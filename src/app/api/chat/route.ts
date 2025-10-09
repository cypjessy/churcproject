// app/api/chat/route.ts
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { message } = await request.json();

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ 
        response: "Peace be with you! Thank you for your message. How can I pray for you today?" 
      });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `You are Pastor Mark Keitany's ministry assistant. Provide brief, compassionate spiritual guidance in 1-2 sentences. Be encouraging and biblical.

User: ${message}

Assistant:`
            }]
          }],
          generationConfig: {
            maxOutputTokens: 150,
            temperature: 0.7
          }
        }),
      }
    );

    if (!response.ok) {
      throw new Error('Gemini API error');
    }

    const data = await response.json();
    const aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text 
      || "Thank you for your message. How can I support you spiritually today?";

    return NextResponse.json({ response: aiResponse });

  } catch (error) {
    // Fallback responses
    return NextResponse.json({ 
      response: "Grace and peace to you! Thank you for connecting with Pastor Mark Keitany's ministry. How can I assist you today?" 
    });
  }
}
