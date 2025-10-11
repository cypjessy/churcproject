
'use server';

import {genkit, type Genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

let ai: Genkit;

function getAi() {
  if (ai) {
    return ai;
  }
  ai = genkit({
    plugins: [
      googleAI(),
    ],
    logLevel: 'silent',
  });
  return ai;
}

ai = getAi();
export {ai};
