
'use server';
import 'dotenv/config';
import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { collection, getDocs, getDoc, query, where, addDoc, serverTimestamp, doc, Firestore } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase/server-init';

const SendSmsInputSchema = z.object({
  recipients: z.array(z.string()).describe('Array of recipient identifiers or raw phone numbers.'),
  message: z.string().describe('The SMS message content.'),
});

const SendSmsOutputSchema = z.object({
  success: z.boolean(),
  error: z.string().optional(),
});

export async function sendSms(input: z.infer<typeof SendSmsInputSchema>): Promise<z.infer<typeof SendSmsOutputSchema>> {
  return sendSmsFlow(input);
}

const sendSmsFlow = ai.defineFlow(
  {
    name: 'sendSmsFlow',
    inputSchema: SendSmsInputSchema,
    outputSchema: SendSmsOutputSchema,
  },
  async ({ recipients, message }) => {
    let firestore: Firestore;
    try {
      // Step 1: Initialize Firebase and get the Firestore instance.
      // This is the most critical part. If this fails, the flow stops.
      firestore = initializeFirebase().firestore;
    } catch (e: any) {
      const errorMessage = `Firebase initialization failed: ${e.message}. Please ensure your FIREBASE_SERVICE_ACCOUNT_KEY is set correctly.`;
      console.error(errorMessage);
      return { success: false, error: errorMessage };
    }

    // Step 2: Check for Africa's Talking credentials.
    if (!process.env.AFRICASTALKING_API_KEY || !process.env.AFRICASTALKING_USERNAME) {
      const errorMessage = "Africa's Talking API Key or Username is not configured in .env.local.";
      console.error(errorMessage);
      return { success: false, error: errorMessage };
    }

    const phoneNumbers = new Set<string>();

    try {
      // Step 3: Gather all phone numbers from the different recipient types.
      for (const recipient of recipients) {
        if (recipient.startsWith('+')) {
            phoneNumbers.add(recipient);
        } else if (recipient === 'all') {
          const membersSnapshot = await getDocs(collection(firestore, 'members'));
          membersSnapshot.forEach(doc => {
            const phone = doc.data().phone;
            if (phone) phoneNumbers.add(phone);
          });
        } else if (recipient.startsWith('department:')) {
          const departmentId = recipient.split(':')[1];
          const q = query(collection(firestore, 'members'), where('department', '==', departmentId));
          const membersSnapshot = await getDocs(q);
          membersSnapshot.forEach(doc => {
              const phone = doc.data().phone;
              if(phone) phoneNumbers.add(phone);
          });
        } else if (recipient.startsWith('homechurch:')) {
            const homeChurchId = recipient.split(':')[1];
            const hcDoc = await getDoc(doc(firestore, 'homeChurches', homeChurchId));
            if (hcDoc.exists()) {
                const members = hcDoc.data().members || [];
                members.forEach((member: { phone: string; }) => {
                    if (member.phone) phoneNumbers.add(member.phone);
                });
            }
        } else if (recipient.startsWith('member:')) {
          const memberId = recipient.split(':')[1];
          const memberDoc = await getDoc(doc(firestore, 'members', memberId));
          if (memberDoc.exists()) {
              const phone = memberDoc.data().phone;
              if (phone) phoneNumbers.add(phone);
          }
        }
      }

      const uniquePhoneNumbers = Array.from(phoneNumbers);
      
      if (uniquePhoneNumbers.length === 0) {
        throw new Error("No valid phone numbers found for the selected recipients.");
      }
      
      // Step 4: Send the SMS via Africa's Talking.
      const africastalking = require('africastalking')({
        apiKey: process.env.AFRICASTALKING_API_KEY,
        username: process.env.AFRICASTALKING_USERNAME,
      });

      const sms = africastalking.SMS;
      const options = {
          to: uniquePhoneNumbers,
          message: message,
      };

      const response = await sms.send(options);
      
      // Step 5: Log the successful message.
      await addDoc(collection(firestore, 'messages'), {
        recipients,
        message,
        sentAt: serverTimestamp(),
        recipientCount: uniquePhoneNumbers.length,
        status: 'Sent',
        apiResponse: response,
      });

      return { success: true };

    } catch (error: any) {
      // Step 6: Catch any errors from steps 3-5 and log them.
      console.error('Error in sendSmsFlow:', error);
      const errorMessage = error.message || 'An unknown error occurred while sending SMS.';
      
      try {
        await addDoc(collection(firestore, 'messages'), {
          recipients,
          message,
          sentAt: serverTimestamp(),
          recipientCount: Array.from(phoneNumbers).length,
          status: 'Failed',
          error: errorMessage,
        });
      } catch (loggingError: any) {
        console.error("Failed to log error to Firestore:", loggingError);
      }

      return { success: false, error: errorMessage };
    }
  }
);
