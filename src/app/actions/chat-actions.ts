'use server';

import { z } from 'zod';
import { SERVICE_TIMES, ABOUT_US } from '@/lib/placeholder-data';
import admin from 'firebase-admin';

// Initialize Firebase Admin SDK if not already initialized
if (!admin.apps.length) {
  try {
    admin.initializeApp({
      credential: admin.credential.applicationDefault(),
    });
  } catch (error) {
    console.error('Firebase admin initialization error', error);
  }
}

const firestore = admin.firestore();
const FieldValue = admin.firestore.FieldValue;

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


const createSessionSchema = z.object({
  sessionId: z.string(),
  userName: z.string(),
  location: z.string().optional(),
  initialMessage: z.string(),
});

export async function createChatSession(data: z.infer<typeof createSessionSchema>) {
  try {
    const validation = createSessionSchema.safeParse(data);
    if (!validation.success) {
      throw new Error('Invalid data for creating chat session.');
    }
    
    const { sessionId, userName, location, initialMessage } = validation.data;
    
    const chatRef = firestore.collection('chatSessions').doc(sessionId);
    await chatRef.set({
      userName: userName,
      location: location || 'Not provided',
      createdAt: FieldValue.serverTimestamp(),
      messages: [{ role: 'assistant', content: initialMessage }]
    });
    return { success: true };
  } catch (error) {
    console.error('Error creating chat session:', error);
    return { success: false, error: (error as Error).message };
  }
}

const updateSessionSchema = z.object({
    sessionId: z.string(),
    userMessage: z.string(),
    userName: z.string().optional(),
});

export async function updateChatSession(data: z.infer<typeof updateSessionSchema>) {
    try {
        const validation = updateSessionSchema.safeParse(data);
        if (!validation.success) {
          throw new Error('Invalid data for updating chat session.');
        }

        const { sessionId, userMessage, userName } = validation.data;
        const assistantMessage = getCodedResponse(userMessage, userName);

        const chatRef = firestore.collection('chatSessions').doc(sessionId);
        await chatRef.update({
            messages: FieldValue.arrayUnion(
                { role: 'user', content: userMessage },
                { role: 'assistant', content: assistantMessage }
            )
        });

        return { success: true, response: assistantMessage };
    } catch (error) {
        console.error('Error updating chat session:', error);
        return { success: false, error: (error as Error).message, response: "I'm having trouble at the moment. Please try again." };
    }
}
