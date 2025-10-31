'use server';
import 'dotenv/config';
import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { initializeFirebase } from '@/firebase/server-init';
import { Timestamp, FieldValue } from 'firebase-admin/firestore';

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
    const { firestore } = initializeFirebase(); // Admin SDK instance

    try {
      if (!process.env.AFRICASTALKING_API_KEY || !process.env.AFRICASTALKING_USERNAME) {
        throw new Error("Africa's Talking API Key or Username is not configured in environment variables.");
      }

      const phoneNumbers = new Set<string>();

      for (const recipient of recipients) {
        if (recipient.startsWith('+')) {
          phoneNumbers.add(recipient);
        } else if (recipient === 'all') {
          const membersSnapshot = await firestore.collection('members').get();
          membersSnapshot.forEach(doc => {
            const phone = doc.data().phone;
            if (phone) phoneNumbers.add(phone);
          });
        } else if (recipient.startsWith('department:')) {
          const departmentId = recipient.split(':')[1];
          const membersSnapshot = await firestore.collection('members')
            .where('department', '==', departmentId)
            .get();
          membersSnapshot.forEach(doc => {
            const phone = doc.data().phone;
            if (phone) phoneNumbers.add(phone);
          });
        } else if (recipient.startsWith('homechurch:')) {
          const homeChurchId = recipient.split(':')[1];
          const hcDoc = await firestore.collection('homeChurches').doc(homeChurchId).get();
          if (hcDoc.exists) {
            const members = hcDoc.data().members || [];
            members.forEach((member: { phone: string }) => {
              if (member.phone) phoneNumbers.add(member.phone);
            });
          }
        } else if (recipient.startsWith('member:')) {
          const memberId = recipient.split(':')[1];
          const memberDoc = await firestore.collection('members').doc(memberId).get();
          if (memberDoc.exists) {
            const phone = memberDoc.data().phone;
            if (phone) phoneNumbers.add(phone);
          }
        }
      }

      const uniquePhoneNumbers = Array.from(phoneNumbers);

      if (uniquePhoneNumbers.length === 0) {
        throw new Error("No valid phone numbers found for the selected recipients.");
      }

      const africastalking = require('africastalking')({
        apiKey: process.env.AFRICASTALKING_API_KEY,
        username: process.env.AFRICASTALKING_USERNAME,
      });

      const sms = africastalking.SMS;
      const response = await sms.send({
        to: uniquePhoneNumbers,
        message: message,
      });

      await firestore.collection('messages').add({
        recipients,
        message,
        sentAt: FieldValue.serverTimestamp(),
        recipientCount: uniquePhoneNumbers.length,
        status: 'Sent',
        apiResponse: response,
      });

      return { success: true };

    } catch (error: any) {
      console.error('Error in sendSmsFlow:', error);
      const errorMessage = error.message || 'An unknown error occurred while sending SMS.';

      try {
        await firestore.collection('messages').add({
          recipients,
          message,
          sentAt: FieldValue.serverTimestamp(),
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
