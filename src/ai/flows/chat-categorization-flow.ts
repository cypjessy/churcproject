
/**
 * @fileOverview An AI agent for categorizing chat conversations.
 *
 * - categorizeChat - A function that analyzes a chat message to determine if it's important.
 * - ChatCategorizationInput - The input type for the categorizeChat function.
 * - ChatCategorizationOutput - The return type for the categorizeChat function.
 */
'use server';

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { firestore } from '@/firebase/server'; // Import firestore to ensure admin context is loaded

const ChatCategorizationInputSchema = z.object({
  firstMessage: z.string().describe('The first message from the user in a chat conversation.'),
});
export type ChatCategorizationInput = z.infer<typeof ChatCategorizationInputSchema>;

const ChatCategorizationOutputSchema = z.object({
  isImportant: z.boolean().describe('Whether the conversation is considered important or requires priority attention.'),
  reason: z.string().describe('A brief explanation for why the chat is or is not important.'),
});
export type ChatCategorizationOutput = z.infer<typeof ChatCategorizationOutputSchema>;

export async function categorizeChat(input: ChatCategorizationInput): Promise<ChatCategorizationOutput> {
  return chatCategorizationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'chatCategorizationPrompt',
  input: { schema: ChatCategorizationInputSchema },
  output: { schema: ChatCategorizationOutputSchema },
  prompt: `You are an AI assistant for a church pastor. Your task is to analyze the first message of a user's conversation and determine if it requires priority attention.

  A conversation is considered "important" if it meets any of the following criteria:
  - Expresses urgent need for pastoral care (e.g., mentions death, grief, crisis, severe depression, or spiritual struggle).
  - Contains a direct, non-scheduling-related question for the pastor.
  - Expresses a complaint, significant concern, or negative feedback about the church.
  - Mentions a potential security issue.
  - Involves a large group planning a visit or a person of significant note (e.g., a community leader).

  A conversation is NOT important if it is a general question, a request for information (like service times), or a simple greeting. Appointment scheduling is handled separately and is not considered a priority flag.

  Analyze the following user message:
  "{{{firstMessage}}}"

  Based on this message, set 'isImportant' to true or false and provide a brief reason for your decision.`,
});

const chatCategorizationFlow = ai.defineFlow(
  {
    name: 'chatCategorizationFlow',
    inputSchema: ChatCategorizationInputSchema,
    outputSchema: ChatCategorizationOutputSchema,
  },
  async (input) => {
    // Although this flow doesn't directly use firestore,
    // importing it ensures the admin SDK is initialized in the server context,
    // which is required for Genkit to operate correctly in this environment.
    if (!firestore) {
        console.warn("Firestore not initialized for categorization flow, but proceeding.");
    }
    
    const { output } = await prompt(input);

    return output || { isImportant: false, reason: "Could not determine importance." };
  }
);
