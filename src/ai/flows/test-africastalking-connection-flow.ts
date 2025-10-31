'use server';
import 'dotenv/config';
import { ai } from '@/ai/genkit';
import { z } from 'zod';

const TestATOutputSchema = z.object({
  success: z.boolean(),
  message: z.string(),
});

export async function testAfricasTalkingConnection(): Promise<z.infer<typeof TestATOutputSchema>> {
  return testAfricasTalkingConnectionFlow();
}

const testAfricasTalkingConnectionFlow = ai.defineFlow(
  {
    name: 'testAfricasTalkingConnectionFlow',
    outputSchema: TestATOutputSchema,
  },
  async () => {
    const apiKey = process.env.AFRICASTALKING_API_KEY;
    const username = process.env.AFRICASTALKING_USERNAME;

    if (!apiKey || !username) {
      return {
        success: false,
        message: "Africa's Talking API Key or Username is not configured in your environment variables. Please check your .env.local file."
      };
    }

    try {
      const africastalking = require('africastalking')({
        apiKey,
        username,
      });

      // Fetching application data is a good way to test credentials
      const appData = await africastalking.APPLICATION.fetchApplicationData();
      
      return {
        success: true,
        message: `Successfully connected. Your account balance is: ${appData.UserData.balance}`,
      };

    } catch (error: any) {
      console.error("Africa's Talking Connection Error:", error);
      let errorMessage = error.message || 'An unknown error occurred.';
      if (error.statusCode === 401) {
          errorMessage = "Authentication failed. Please check your API key and username.";
      }
      return {
        success: false,
        message: `Connection Failed: ${errorMessage}`,
      };
    }
  }
);
