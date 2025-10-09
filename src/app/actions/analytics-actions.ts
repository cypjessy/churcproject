'use server';

import { firestore } from '@/firebase/server';
import { FieldValue } from 'firebase-admin/firestore';

const analyticsRef = firestore.collection('analytics').doc('siteStats');

async function incrementCounter(field: string) {
  try {
    await analyticsRef.set({ [field]: FieldValue.increment(1) }, { merge: true });
    return { success: true };
  } catch (error) {
    console.error(`Failed to increment ${field}:`, error);
    return { success: false, error: 'Failed to update analytics.' };
  }
}

export async function trackAppointmentPlanned() {
  return await incrementCounter('appointmentsPlanned');
}

export async function trackVisitPlanned() {
  return await incrementCounter('plannedVisits');
}

export async function trackChatInteraction() {
  return await incrementCounter('chatInteractions');
}
