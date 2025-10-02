'use server';

/**
 * @fileOverview A sermon summarization AI agent.
 *
 * - sermonSummaryGeneration - A function that handles the sermon summarization process.
 * - SermonSummaryGenerationInput - The input type for the sermonSummaryGeneration function.
 * - SermonSummaryGenerationOutput - The return type for the sermonSummaryGeneration function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SermonSummaryGenerationInputSchema = z.object({
  audioTranscript: z
    .string()
    .describe(
      'The audio transcript of the sermon.'
    ),
});
export type SermonSummaryGenerationInput = z.infer<typeof SermonSummaryGenerationInputSchema>;

const SermonSummaryGenerationOutputSchema = z.object({
  summary: z.string().describe('A short summary of the sermon.'),
  progress: z.string().describe('The progress of the sermon summarization.'),
});
export type SermonSummaryGenerationOutput = z.infer<typeof SermonSummaryGenerationOutputSchema>;

export async function sermonSummaryGeneration(input: SermonSummaryGenerationInput): Promise<SermonSummaryGenerationOutput> {
  return sermonSummaryGenerationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'sermonSummaryGenerationPrompt',
  input: {schema: SermonSummaryGenerationInputSchema},
  output: {schema: SermonSummaryGenerationOutputSchema},
  prompt: `You are an expert sermon summarizer.

  You will use the provided transcript to generate a concise and informative summary of the sermon's key message.

  Transcript: {{{audioTranscript}}}`,
});

const sermonSummaryGenerationFlow = ai.defineFlow(
  {
    name: 'sermonSummaryGenerationFlow',
    inputSchema: SermonSummaryGenerationInputSchema,
    outputSchema: SermonSummaryGenerationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return {
      ...output!,
      progress: 'Generated a short summary of the sermon from the audio transcript.',
    };
  }
);
