
'use server';

/**
 * @fileOverview An AI tool for scheduling appointments.
 *
 * - scheduleAppointmentTool - A Genkit tool that allows the AI to save appointment details to Firestore.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import * as admin from 'firebase-admin';
import { categorizeChat } from '@/ai/flows/chat-categorization-flow';

// This function ensures Firebase is initialized, but only once.
const initializeFirebaseAdmin = () => {
  if (!admin.apps.length) {
    try {
      // This works in environments like Google Cloud Functions where GOOGLE_APPLICATION_CREDENTIALS is set.
      admin.initializeApp({
        credential: admin.credential.applicationDefault(),
      });
    } catch (e) {
      console.error("Firebase admin initialization failed:", e);
    }
  }
  return admin.firestore();
};


const AppointmentSchema = z.object({
  name: z.string().describe('The full name of the person requesting the appointment.'),
  phone: z.string().describe('The contact phone number of the person.'),
  reason: z.string().describe('A brief reason for the appointment.'),
  requestedDate: z.string().describe("The user's preferred date and time for the appointment (e.g., 'Tomorrow at 3 PM', 'Next Tuesday morning')."),
});

export const scheduleAppointmentTool = ai.defineTool(
  {
    name: 'scheduleAppointment',
    description: 'Saves a user\'s appointment request to the database. Use this when a user confirms their name, phone number, reason for the meeting, and preferred time.',
    inputSchema: AppointmentSchema,
    outputSchema: z.object({
      success: z.boolean(),
      message: z.string(),
    }),
  },
  async (input) => {
    const db = initializeFirebaseAdmin();
    if (!db) {
      const errorMessage = "I'm sorry, but I'm unable to access the calendar right now. Please try again later.";
      console.error("Firestore not available for scheduleAppointmentTool.");
      return { success: false, message: errorMessage };
    }
    try {
      const { isImportant } = await categorizeChat({ firstMessage: input.reason });

      await db.collection('appointments').add({
        ...input,
        status: 'pending',
        isImportant: isImportant,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      return { success: true, message: `I have scheduled an appointment for ${input.name}. Someone from our team will call you at ${input.phone} to confirm the details.` };
    } catch (error) {
      console.error('Error scheduling appointment:', error);
      return { success: false, message: 'I encountered an error while trying to schedule your appointment. Please try again.' };
    }
  }
);
