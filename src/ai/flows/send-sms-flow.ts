
'use server';
import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { collection, getDocs, getDoc, query, where, addDoc, serverTimestamp, doc } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase/server-init';

const SendSmsInputSchema = z.object({
  recipients: z.array(z.string()).describe('Array of recipient identifiers.'),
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
    const { firestore } = initializeFirebase();
    const phoneNumbers = new Set<string>();

    try {
      for (const recipient of recipients) {
        if (recipient === 'all') {
          const membersSnapshot = await getDocs(collection(firestore, 'members'));
          membersSnapshot.forEach(doc => {
            const phone = doc.data().phone;
            if (phone) phoneNumbers.add(phone);
          });
        } else if (recipient.startsWith('department:')) {
          const departmentId = recipient.split(':')[1];
          // Map department ID to collection name
          const collections: Record<string, string> = {
              'ushering': 'ushers',
              'security': 'securityMembers',
              'choir': 'choirMembers',
              'sanctuary-keepers': 'sanctuaryKeepers',
              'teens': 'teenMembers',
              'youth': 'youthMembers',
              'sunday-school': 'sundaySchoolMembers',
              'protocols': 'protocolMembers'
          }
          const collectionName = collections[departmentId];
          if(collectionName) {
            const deptSnapshot = await getDocs(collection(firestore, collectionName));
            deptSnapshot.forEach(doc => {
                const phone = doc.data().phone;
                if(phone) phoneNumbers.add(phone);
            });
          }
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
        throw new Error("No recipients found for the selected options.");
      }

      if (!process.env.AFRICASTALKING_API_KEY || !process.env.AFRICASTALKING_USERNAME) {
        throw new Error("Africa's Talking credentials are not configured in the environment.");
      }
      
      const africastalking = require('africastalking')({
        apiKey: process.env.AFRICASTALKING_API_KEY,
        username: process.env.AFRICASTALKING_USERNAME,
      });

      const sms = africastalking.SMS;
      
      const options = {
          to: uniquePhoneNumbers,
          message: message,
          // from: 'YOUR_SENDER_ID' // Optional: You can set a sender ID if you have one
      };

      const response = await sms.send(options);
      console.log("Africa's Talking API Response:", response);
      
      // Save message to history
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
      console.error('Error in sendSmsFlow:', error);
      
      // Save error to history
      await addDoc(collection(firestore, 'messages'), {
        recipients,
        message,
        sentAt: serverTimestamp(),
        recipientCount: Array.from(phoneNumbers).length,
        status: 'Failed',
        error: error.message || 'Failed to process SMS request.'
      });

      return { success: false, error: error.message || 'Failed to process SMS request.' };
    }
  }
);
