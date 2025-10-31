'use server';
import 'dotenv/config';
import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { initializeFirebase } from '@/firebase/server-init';

const TestFirebaseOutputSchema = z.object({
  success: z.boolean(),
  message: z.string(),
});

export async function testFirebaseConnection(): Promise<z.infer<typeof TestFirebaseOutputSchema>> {
  return testFirebaseConnectionFlow();
}

const testFirebaseConnectionFlow = ai.defineFlow(
  {
    name: 'testFirebaseConnectionFlow',
    outputSchema: TestFirebaseOutputSchema,
  },
  async () => {
    try {
      // This will throw an error if initialization fails
      initializeFirebase();
      
      // If we get here, it means initialization was successful.
      return { 
        success: true, 
        message: 'Successfully connected to Firebase using the provided service account key.' 
      };
    } catch (e: any) {
      // Catch the specific error from our server-init file.
      return { 
        success: false, 
        message: `Connection Failed: ${e.message}` 
      };
    }
  }
);
