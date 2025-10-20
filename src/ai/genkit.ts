'use server';

import { genkit, type GenkitErrorCode } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

// Initialize the Google AI plugin with configuration
const googleAIPlugin = googleAI({
  apiKey: process.env.GOOGLE_API_KEY,
});

// Initialize Genkit
export const ai = genkit({
  plugins: [
    googleAIPlugin,
  ],
  allowBrowser: true,
  errorHandler: (err: GenkitErrorCode, errDetails?: any) => {
    console.error(`[Genkit Error: ${err}]`, errDetails);
  },
});
