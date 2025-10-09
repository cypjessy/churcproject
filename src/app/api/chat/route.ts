// app/api/chat/route.ts
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { message } = await request.json();

    if (!message) {
      return NextResponse.json({ 
        response: "Peace be with you! Thank you for reaching out. How can I support you spiritually today?" 
      });
    }

    // Simple fallback responses for now - we'll add Gemini later
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('pray') || lowerMessage.includes('prayer')) {
      return NextResponse.json({ 
        response: "I receive your prayer request. Remember the words of Philippians 4:6-7: 'Do not be anxious about anything, but in every situation, by prayer and petition, with thanksgiving, present your requests to God.' Our prayer team will be interceding for you." 
      });
    }
    
    if (lowerMessage.includes('service') || lowerMessage.includes('time') || lowerMessage.includes('church')) {
      return NextResponse.json({ 
        response: "Our worship services are:\nSunday: 8:00 AM & 10:30 AM\nWednesday: 6:00 PM (Bible Study)\nWe'd love to welcome you! Our church is located in Nakuru, Kenya." 
      });
    }
    
    if (lowerMessage.includes('guidance') || lowerMessage.includes('help')) {
      return NextResponse.json({ 
        response: "I'm here to offer spiritual support. Proverbs 3:5-6 reminds us: 'Trust in the Lord with all your heart and lean not on your own understanding; in all your ways submit to him, and he will make your paths straight.'" 
      });
    }

    // Default response
    return NextResponse.json({ 
      response: "Grace and peace to you! Thank you for your message. I'm Pastor Mark Keitany's ministry assistant. How can I support you in prayer or provide spiritual guidance today?" 
    });

  } catch (error) {
    console.error('Chat API Error:', error);
    return NextResponse.json({ 
      response: "Peace be with you! Thank you for reaching out. Our ministry team will respond to you shortly. How can we pray for you today?" 
    });
  }
}
