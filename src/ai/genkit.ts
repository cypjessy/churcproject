'use server';

import { genkit, type GenkitErrorCode } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';
import firebase from '@genkit-ai/firebase';

// Initialize the Google AI plugin with configuration
const googleAIPlugin = googleAI({
  apiKey: process.env.GOOGLE_API_KEY,
});

// Initialize Genkit without evaluator for now
export const ai = genkit({
  plugins: [
    googleAIPlugin,
    firebase(),
    // Remove evaluator until we find the correct import
  ],
  traceStore: 'firebase',
  allowBrowser: true,
  errorHandler: (err: GenkitErrorCode, errDetails?: any) => {
    console.error(`[Genkit Error: ${err}]`, errDetails);
  },
});
