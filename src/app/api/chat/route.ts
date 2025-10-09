
// app/api/chat/route.ts
import { NextResponse } from 'next/server';
import { ABOUT_US, SERVICE_TIMES } from '@/lib/placeholder-data';

// Create a knowledge base for the AI
const knowledgeBase = `
  Pastor: ${ABOUT_US.pastorName} (${ABOUT_US.pastorTitle})
  Location: Nakuru Nairobi Highway opposite Blankets Free Area, Nakuru, Kenya.
  Contact Phone: +254 722 656906
  Contact Email: hello@modchurch.org
  Service Times:
  ${SERVICE_TIMES.map(s => `- ${s.name}: ${s.time}`).join('\n  ')}
  Common Questions:
  - How to submit a prayer request: You can email your prayer requests to hello@modchurch.org.
  - Bible Study times: Our weekly Bible study, "Empowerment & Holy Communion," is on Mondays from 5:00 PM to 6:30 PM. We also have a "Deliverance Service" on Tuesdays from 9:00 AM to 1:00 PM.
`;

/**
 * Retries fetch with exponential backoff.
 * @param url The URL to fetch.
 * @param options The request options.
 * @param retries Number of retries.
 * @param delay Initial delay in ms.
 * @returns The fetch response.
 */
async function fetchWithRetry(url: string, options: RequestInit, retries = 3, delay = 1000): Promise<Response> {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(url, options);
      if (response.status === 429 && i < retries - 1) {
        console.warn(`Rate limit hit. Retrying in ${delay * Math.pow(2, i)}ms...`);
        await new Promise(res => setTimeout(res, delay * Math.pow(2, i)));
        continue; // Try next iteration
      }
      return response; // Return response if not a rate limit or if it's the last retry
    } catch (error) {
      if (i < retries - 1) {
        console.warn(`Fetch failed. Retrying in ${delay * Math.pow(2, i)}ms...`);
        await new Promise(res => setTimeout(res, delay * Math.pow(2, i)));
        continue;
      }
      throw error; // Rethrow error on last attempt
    }
  }
  // This part should be unreachable if retries > 0, but is a safeguard.
  throw new Error("Max retries reached without a successful response.");
}


export async function POST(request: Request) {
  try {
    const { message } = await request.json();

    // --- Input Validation ---
    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return NextResponse.json(
        { response: "Please provide a valid message." },
        { status: 400 }
      );
    }
    // --- End Input Validation ---

    console.log("Chat API Request:", { message, timestamp: new Date().toISOString() });

    if (!process.env.GEMINI_API_KEY) {
      // This is a fallback if the API key is not set.
      return NextResponse.json({ 
        response: "Peace be with you! My AI systems are currently offline, but our team is here for you. For service times or locations, please check our website. How can I pray for you today?" 
      });
    }

    const response = await fetchWithRetry(
      `https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `You are Pastor Mark Keitany's friendly and compassionate ministry assistant.
              
              **Your Primary Goal:**
              - Provide brief, encouraging, and biblically-based spiritual guidance (1-3 sentences).
              - Use the specific information from the 'Knowledge Base' below to answer questions about service times, location, contact info, etc.
              - If the user asks for something outside your knowledge (e.g., 'what's the weather like?'), politely decline and refocus on spiritual or ministry-related topics.
              - If a question is about personal counseling, gently guide them to contact the church office at hello@modchurch.org for Pastor Mark Keitany's availability. Do not attempt to counsel them yourself.

              **Knowledge Base:**
              ${knowledgeBase}

              **Interaction:**
              User: "${message}"
              Assistant:`
            }]
          }],
          generationConfig: {
            maxOutputTokens: 200,
            temperature: 0.7,
            topP: 1,
            topK: 1,
          }
        }),
      }
    );
    
    // --- Rate Limit Handling ---
    if (response.status === 429) {
      return NextResponse.json(
        { response: "The assistant is currently experiencing high traffic. Please try again in a moment." },
        { status: 429 }
      );
    }
    // --- End Rate Limit Handling ---

    if (!response.ok) {
        // Log the error and forward a proper error response
        const errorData = await response.json();
        console.error("Gemini API Error:", response.status, errorData);
        return NextResponse.json(
          { response: "I'm sorry, I'm having trouble connecting to my knowledge base at the moment. Please try again shortly." },
          { status: response.status }
        );
    }
    
    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

    // --- Response Validation ---
    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      console.warn("Gemini API returned an empty or malformed response:", data);
      return NextResponse.json({ 
        response: "Thank you for your message. I'm here to help. How can I support you spiritually today?" 
      });
    }
    // --- End Response Validation ---

    return NextResponse.json({ response: text.trim() });

  } catch (error: any) {
    console.error("Chat API Error:", error);
    // Fallback response for JSON parsing errors or other unexpected issues
    return NextResponse.json(
        { response: "Grace and peace to you! I seem to be having some technical difficulties. Please feel free to browse our website for information, and know that you are in our prayers." }, 
        { status: 500 }
    );
  }
}
