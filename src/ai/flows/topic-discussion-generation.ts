'use server';

/**
 * @fileOverview A topic discussion and suggestion AI agent.
 *
 * - topicDiscussionGeneration - A function that handles the topic discussion generation process.
 * - TopicDiscussionGenerationInput - The input type for the topicDiscussionGeneration function.
 * - TopicDiscussionGenerationOutput - The return type for the topicDiscussionGeneration function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TopicDiscussionGenerationInputSchema = z.object({
  topic: z.string().describe('The topic for which to generate discussion and suggestions.'),
});
export type TopicDiscussionGenerationInput = z.infer<typeof TopicDiscussionGenerationInputSchema>;

const SectionSchema = z.object({
  title: z.string().describe('The title of the discussion section.'),
  content: z.string().describe('The detailed content for the discussion section.'),
});

const SuggestionSchema = z.object({
  title: z.string().describe('The title of the suggestion.'),
  content: z.string().describe('The content of the suggestion.'),
});

const TopicDiscussionGenerationOutputSchema = z.object({
  title: z.string().describe('A compelling title for the topic page.'),
  introduction: z.string().describe('An engaging introduction to the topic from a faith-based perspective.'),
  sections: z.array(SectionSchema).describe('An array of discussion sections with titles and content.'),
  suggestions: z.array(SuggestionSchema).describe('A list of practical suggestions for the reader.'),
});
export type TopicDiscussionGenerationOutput = z.infer<typeof TopicDiscussionGenerationOutputSchema>;

export async function topicDiscussionGeneration(input: TopicDiscussionGenerationInput): Promise<TopicDiscussionGenerationOutput> {
  return topicDiscussionGenerationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'topicDiscussionGenerationPrompt',
  input: {schema: TopicDiscussionGenerationInputSchema},
  output: {schema: TopicDiscussionGenerationOutputSchema},
  prompt: `You are an expert in Christian guidance and pastoral care. Your task is to generate a well-arranged discussion for readers on a specific topic from a biblical and faith-based perspective.

  The topic is: {{{topic}}}

  Please generate the following:
  1. A compelling title for the page.
  2. An engaging introduction that frames the topic within a Christian worldview.
  3. At least three detailed discussion sections, each with a title and content that explores different facets of the topic, incorporating biblical principles or verses where appropriate.
  4. A list of at least three practical suggestions or action steps for the reader to apply in their life.

  The tone should be compassionate, encouraging, and helpful.`,
});

const topicDiscussionGenerationFlow = ai.defineFlow(
  {
    name: 'topicDiscussionGenerationFlow',
    inputSchema: TopicDiscussionGenerationInputSchema,
    outputSchema: TopicDiscussionGenerationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
