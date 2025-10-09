
'use server';

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { admin } from '@/lib/firebase-admin';
import { SERVICE_TIMES } from '@/lib/placeholder-data';
import { Timestamp } from 'firebase-admin/firestore';

// Tool to get church service times
export const getServiceTimes = ai.defineTool(
  {
    name: 'getServiceTimes',
    description: 'Returns the schedule for all church services.',
    outputSchema: z.string(),
  },
  async () => {
    const schedule = SERVICE_TIMES.map(s => `${s.name}: ${s.time}`).join('\n');
    return `Our service times are as follows:\n${schedule}`;
  }
);

// Tool to get church contact information
export const getContactInfo = ai.defineTool(
  {
    name: 'getContactInfo',
    description: 'Returns the contact phone number and email for the church.',
    outputSchema: z.object({
      phone: z.string(),
      email: z.string(),
    }),
  },
  async () => {
    return {
      phone: '+254 722 656906',
      email: 'hello@modchurch.org',
    };
  }
);

// Tool to get upcoming events
export const getUpcomingEvents = ai.defineTool(
  {
    name: 'getUpcomingEvents',
    description: 'Returns a list of the next 3 upcoming church events.',
    outputSchema: z.array(z.object({
      title: z.string(),
      date: z.string(),
      time: z.string(),
      location: z.string(),
    })),
  },
  async () => {
    const firestore = admin.firestore();
    const today = new Date();
    const eventsRef = firestore.collection('events');
    const snapshot = await eventsRef
      .where('date', '>=', today)
      .orderBy('date', 'asc')
      .limit(3)
      .get();
    
    if (snapshot.empty) {
      return [];
    }

    return snapshot.docs.map(doc => {
        const data = doc.data();
        // Correctly handle Timestamp to Date conversion
        const eventDate = data.date instanceof Timestamp ? data.date.toDate() : new Date(data.date);
        return {
            title: data.title,
            date: eventDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
            time: data.time,
            location: data.location
        }
    });
  }
);

// Tool to get recent sermons
export const getRecentSermons = ai.defineTool(
    {
      name: 'getRecentSermons',
      description: 'Returns a list of the 3 most recent sermons.',
      outputSchema: z.array(z.object({
        title: z.string(),
        speaker: z.string(),
        date: z.string(),
      })),
    },
    async () => {
        const firestore = admin.firestore();
        const sermonsRef = firestore.collection('sermons');
        const snapshot = await sermonsRef
            .orderBy('date', 'desc')
            .limit(3)
            .get();

        if (snapshot.empty) {
            return [];
        }

        return snapshot.docs.map(doc => {
            const data = doc.data();
            // Correctly handle Timestamp to Date conversion
            const sermonDate = data.date instanceof Timestamp ? data.date.toDate() : new Date(data.date);
            return {
                title: data.title,
                speaker: data.speaker,
                date: sermonDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
            }
        });
    }
);
