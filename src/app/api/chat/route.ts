
'use server';

import { NextResponse } from 'next/server';

// Simple fallback responses
const FALLBACK_RESPONSES: { [key: string]: string } = {
  prayer: "I receive your prayer request. Remember Philippians 4:6-7: 'Do not be anxious about anything, but in every situation, by prayer and petition, with thanksgiving, present your requests to God.' Our prayer team will be interceding for you.",
  service: "Our worship services are:\nSunday: 8:00 AM & 10:30 AM\nWednesday: 6:00 PM (Bible Study)\nWe'd love to welcome you in Nakuru, Kenya!",
  guidance: "I'm here to offer spiritual support. Proverbs 3:5-6 reminds us: 'Trust in the Lord with all your heart and lean not on your own understanding; in all your ways submit to him, and he will make your paths straight.'",
  ministry: "Pastor Mark Keitany's ministry focuses on evangelism, discipleship, and community transformation through Bible studies, youth programs, and outreach initiatives.",
  default: "Grace and peace to you! Thank you for connecting with Pastor Mark Keitany's ministry. How can I support you spiritually today?"
};

function getFallbackResponse(message: string): string {
  const lowerMessage = message.toLowerCase();
  
  if (lowerMessage.includes('pray')) return FALLBACK_RESPONSES.prayer;
  if (lowerMessage.includes('service') || lowerMessage.includes('time') || lowerMessage.includes('church')) return FALLBACK_RESPONSES.service;
  if (lowerMessage.includes('guidance') || lowerMessage.includes('help') || lowerMessage.includes('counsel')) return FALLBACK_RESPONSES.guidance;
  if (lowerMessage.includes('ministry') || lowerMessage.includes('program') || lowerMessage.includes('outreach')) return FALLBACK_RESPONSES.ministry;
  
  return FALLBACK_RESPONSES.default;
}

async function callGeminiAPI(message: string): Promise<string | null> {
  try {
    // Check if API key exists
    if (!process.env.GEMINI_API_KEY) {
      console.log('GEMINI_API_KEY not found, using fallback');
      return null;
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `You are Pastor Mark Keitany's ministry assistant. Provide spiritual guidance, biblical wisdom, and information about Christian ministry. Be compassionate, encouraging, and grounded in Scripture. Keep responses under 200 words and conversational.

User: ${message}

Assistant:`
            }]
          }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 500,
          }
        }),
      }
    );

    if (!response.ok) {
      console.error('Gemini API error:', response.status);
      return null;
    }

    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || null;
    
  } catch (error) {
    console.error('Gemini API call failed:', error);
    return null;
  }
}

export async function POST(request: Request) {
  try {
    const { message } = await request.json();

    if (!message || typeof message !== 'string') {
      return NextResponse.json({ 
        response: FALLBACK_RESPONSES.default 
      });
    }

    // Try to get response from Gemini AI
    const geminiResponse = await callGeminiAPI(message);
    
    if (geminiResponse) {
      return NextResponse.json({ 
        response: geminiResponse,
        source: 'gemini'
      });
    }

    // Fallback to simple responses
    const fallbackResponse = getFallbackResponse(message);
    return NextResponse.json({ 
      response: fallbackResponse,
      source: 'fallback'
    });

  } catch (error) {
    console.error('Chat API Error:', error);
    return NextResponse.json({ 
      response: FALLBACK_RESPONSES.default,
      source: 'error'
    });
  }
}
