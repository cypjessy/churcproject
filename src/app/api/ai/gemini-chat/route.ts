// app/api/ai/gemini-chat/route.ts
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { message, history } = await request.json();

    if (!message) {
      return NextResponse.json({ 
        response: "Please share your message or prayer request. I'm here to support you." 
      });
    }

    // Check if API key exists
    if (!process.env.GEMINI_API_KEY) {
      console.error('GEMINI_API_KEY is missing');
      return NextResponse.json({ 
        response: "Peace be with you! Thank you for your message. Our ministry team will respond to you shortly." 
      });
    }
    
    // Construct the full conversation history for the API
    const contents = history ? history.map((item: any) => ({
      role: item.role,
      parts: item.content
    })) : [{
      parts: [{
        text: `You are Pastor Mark Keitany's ministry assistant. Provide spiritual guidance, biblical wisdom, and information about Christian ministry. Be compassionate, encouraging, and grounded in Scripture. Keep responses under 250 words.\n\nUser: ${message}\nAssistant:`
      }]
    }];


    // Directly call the Gemini API
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: contents, // Use the full conversation history
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 500,
          }
        }),
      }
    );

    if (!response.ok) {
      const errorBody = await response.text();
      console.error('Gemini API request failed:', response.status, errorBody);
      // Return a graceful fallback instead of throwing error
      return NextResponse.json({ 
        response: "Thank you for your message. I'm here to pray with you and offer spiritual support. How can I specifically help you today?" 
      });
    }

    const data = await response.json();
    const aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text 
      || "Thank you for reaching out. How can I support you in prayer today?";

    return NextResponse.json({ response: aiResponse });

  } catch (error: any) {
    console.error('Gemini AI API Error:', error);
    // Always return a successful response with fallback
    return NextResponse.json({ 
      response: "Peace be with you! Thank you for your message. I'm here to support you spiritually. Please share your prayer request or question." 
    });
  }
}
