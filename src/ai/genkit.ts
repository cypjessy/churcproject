
import { genkit, type GenkitErrorCode } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

// Initialize the Google AI plugin.
// When running in a Google Cloud environment, the API key is not needed
// as it will use the application's default credentials.
const googleAIPlugin = googleAI();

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
