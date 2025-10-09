
'use server';

import { NextResponse } from 'next/server';
import { z } from 'zod';
import { SERVICE_TIMES, ABOUT_US } from '@/lib/placeholder-data';
import admin from '@/lib/firebase-admin';

const getCodedResponse = (message: string, userName?: string): string => {
  const lowerCaseMessage = message.toLowerCase();

  if (lowerCaseMessage.includes('service') || lowerCaseMessage.includes('time')) {
    const serviceTimes = SERVICE_TIMES.map(s => `- ${s.name}: ${s.time}`).join('\n  ');
    return `Of course! Here are our service times:\n\n${serviceTimes}`;
  }

  if (lowerCaseMessage.includes('location') || lowerCaseMessage.includes('address') || lowerCaseMessage.includes('where')) {
    return `You can find us at:\n\nNakuru Nairobi Highway opposite Blankets Free Area, Nakuru, Kenya. We look forward to welcoming you!`;
  }

  if (lowerCaseMessage.includes('contact') || lowerCaseMessage.includes('phone') || lowerCaseMessage.includes('email')) {
    return `You can reach us via:\n\n- Phone: +254 722 656906\n- Email: hello@modchurch.org\n\nWe'd love to hear from you.`;
  }
  
  if (lowerCaseMessage.includes('pastor')) {
      return `Our lead pastor is ${ABOUT_US.pastorName}. If you need personal counseling, please contact the church office at hello@modchurch.org to inquire about his availability.`;
  }

  if (lowerCaseMessage.includes('give') || lowerCaseMessage.includes('offering') || lowerCaseMessage.includes('tithe') || lowerCaseMessage.includes('partner')) {
      return `Thank you for your heart to give! You can partner with us by clicking the "Partner With Us" button on the homepage for secure online giving details.`;
  }
  
  if (lowerCaseMessage.includes('join') || lowerCaseMessage.includes('member') || lowerCaseMessage.includes('register')) {
      return `We'd love for you to join our family! You can officially register as a member by visiting the 'Register' page from the main menu.`;
  }

  if (lowerCaseMessage.includes('livestream') || lowerCaseMessage.includes('online') || lowerCaseMessage.includes('watch')) {
      return `You can join our services live on YouTube and Facebook. Just click the "Watch Online" button on the homepage to find our channels.`;
  }

  if (lowerCaseMessage.includes('kids') || lowerCaseMessage.includes('children')) {
      return `We have a wonderful children's ministry called MOD Kids! It's a fun, safe, and engaging environment where we teach children the foundational truths of the Bible. You can learn more in the "Ministries" section of our website.`;
  }

  if (lowerCaseMessage.includes('youth') || lowerCaseMessage.includes('teen')) {
      return `Our youth ministry, Ignite Youth, is a dynamic community for teens to explore their faith and build strong friendships. Check out the "Ministries" section for more details!`;
  }

  if (lowerCaseMessage.includes('prayer')) {
      return `We believe in the power of prayer. If you need prayer for anything, please know that our team is here for you. You can send your prayer request to our confidential email at hello@modchurch.org.`;
  }

  if (lowerCaseMessage.includes('believe') || lowerCaseMessage.includes('beliefs')) {
      return `We are a Bible-believing church dedicated to sharing the transformative love of Jesus Christ. Our mission is to cultivate a space where people can have a life-changing encounter with God. For a deeper look at our specific beliefs, we encourage you to visit us for a service!`;
  }

  return `Thank you for your message, ${userName || 'friend'}. You can ask me about service times, location, or how to contact us. For more detailed questions, please email us at hello@modchurch.org.`;
};


const chatRequestSchema = z.object({
  message: z.string().min(1).max(1000),
  user_name: z.string().optional(),
  location: z.string().optional(),
  chat_session_id: z.string().optional(),
  action: z.enum(['create', 'update']),
});

export async function POST(req: Request) {
  const firestore = admin.firestore();
  const FieldValue = admin.firestore.FieldValue;

  try {
    const body = await req.json();
    const validation = chatRequestSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({ response: 'Invalid request.' }, { status: 400 });
    }

    const { message, user_name, location, chat_session_id, action } = validation.data;

    if (action === 'create') {
      if (!chat_session_id) {
        return NextResponse.json({ response: 'Session ID is required to create a chat.' }, { status: 400 });
      }
      const chatRef = firestore.collection('chatSessions').doc(chat_session_id);
      await chatRef.set({
        userName: user_name || 'Anonymous',
        location: location || 'Not provided',
        createdAt: FieldValue.serverTimestamp(),
        messages: [{ role: 'assistant', content: message }]
      });
      return NextResponse.json({ response: 'Session created.' });

    } else { // 'update' action
      if (!chat_session_id) {
        return NextResponse.json({ response: 'Session ID is required to update a chat.' }, { status: 400 });
      }
      const chatRef = firestore.collection('chatSessions').doc(chat_session_id);
      const assistantMessage = getCodedResponse(message, user_name);

      await chatRef.update({
        messages: FieldValue.arrayUnion(
          { role: 'user', content: message },
          { role: 'assistant', content: assistantMessage }
        )
      });
      
      return NextResponse.json({ response: assistantMessage });
    }
  } catch (error) {
    console.error('Chat API Error:', error);
    return NextResponse.json({ response: "I'm having a bit of trouble at the moment. Please try again." }, { status: 500 });
  }
}
