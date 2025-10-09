
// src/lib/gemini.ts
'use server';

export async function generateGeminiResponse(message: string, knowledgeBase: string) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('Gemini API key is missing');
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `You are Pastor Mark Keitany's friendly and compassionate ministry assistant.
                
                **Your Primary Goal:**
                - Provide brief, encouraging, and biblically-based spiritual guidance (1-3 sentences).
                - Use the specific information from the 'Knowledge Base' below to answer questions about service times, location, contact info, etc.
                - If the user asks for something outside your knowledge (e.g., 'what's the weather like?'), politely decline and refocus on spiritual or ministry-related topics.
                - If a question is about personal counseling, gently guide them to contact the church office at hello@modchurch.org for Pastor Mark Keitany's availability.

                **Knowledge Base:**
                ${knowledgeBase}

                **Interaction:**
                User: ${message}
                Assistant:`,
                },
              ],
            },
          ],
          generationConfig: {
            maxOutputTokens: 200,
            temperature: 0.7,
            topP: 1,
            topK: 1,
          },
        }),
      }
    );

    const data = await response.json();
    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status}`);
    }

    return data.candidates?.[0]?.content?.parts?.[0]?.text || 'Thank you for your message. How can I support you spiritually today?';
  } catch (error: any) {
    console.error('Gemini API Error:', error.message);
    throw error;
  }
}
