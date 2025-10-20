'use server';

/**
 * @fileoverview This file is the entrypoint for all Genkit AI actions.
 *
 * It exports a configured `ai` object that can be used to define and call
 * AI flows, prompts, and models.
 */

import { genkit, type GenkitErrorCode } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

// Initialize the Google AI plugin.
// You can specify the model, API key, and other options here.
const googleAIPlugin = googleAI();

// Initialize Genkit with the Google AI plugin.
export const ai = genkit({
  plugins: [googleAIPlugin],
  // Where to store traces. By default, traces are stored in-memory.
  traceStore: 'dev-local',
  // Allow running in a browser environment.
  allowBrowser: true,
  // Custom error handler to provide more context.
  errorHandler: (err: GenkitErrorCode, errDetails?: any) => {
    console.error(`[Genkit Error: ${err}]`, errDetails);
    // You could add custom logic here, e.g., logging to a service.
  },
});
