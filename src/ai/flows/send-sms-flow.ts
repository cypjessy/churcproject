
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
          const memberDoc = await getDocs(query(collection(firestore, 'members'), where('__name__', '==', memberId)));
          memberDoc.forEach(doc => {
               const phone = doc.data().phone;
               if (phone) phoneNumbers.add(phone);
          })
        }
      }

      const uniquePhoneNumbers = Array.from(phoneNumbers);
      console.log(`Prepared to send SMS to ${uniquePhoneNumbers.length} unique numbers:`, uniquePhoneNumbers);
      console.log(`Message: ${message}`);

      // *****************************************************************
      // TODO: Africa's Talking API Integration
      //
      // 1. Install the Africa's Talking SDK: `npm install africastalking`
      // 2. Uncomment the code below.
      // 3. Add your Africa's Talking USERNAME and API_KEY to your .env file
      // *****************************************************************
      
      /*
      const africastalking = require('africastalking')({
        apiKey: process.env.AFRICASTALKING_API_KEY,
        username: process.env.AFRICASTALKING_USERNAME,
      });

      const sms = africastalking.SMS;
      
      const options = {
          to: uniquePhoneNumbers,
          message: message,
          // from: 'YOUR_SENDER_ID' // Optional
      };

      const response = await sms.send(options);
      console.log(response);
      */
      
      // Save message to history
      await addDoc(collection(firestore, 'messages'), {
        recipients,
        message,
        sentAt: serverTimestamp(),
        // You might want to add status, number of recipients, etc.
        recipientCount: uniquePhoneNumbers.length,
      });

      // Placeholder success response
      return { success: true };

    } catch (error: any) {
      console.error('Error in sendSmsFlow:', error);
      return { success: false, error: error.message || 'Failed to process SMS request.' };
    }
  }
);
