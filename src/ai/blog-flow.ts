'use server';
/**
 * @fileOverview A flow for generating blog content.
 *
 * - generateBlogContent - A function that generates blog content based on a title and image.
 * - GenerateBlogContentInput - The input type for the function.
 * - GenerateBlogContentOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod'; // Import from zod, not genkit

const GenerateBlogContentInputSchema = z.object({
  title: z.string().describe('The title of the blog post.'),
  imageUrl: z.string().url().describe('The URL of an image related to the blog post.'),
});
export type GenerateBlogContentInput = z.infer<typeof GenerateBlogContentInputSchema>;

const GenerateBlogContentOutputSchema = z.object({
  excerpt: z.string().describe('A short, engaging summary of the blog post (2-3 sentences).'),
  content: z.string().describe('The full content of the blog post, written in a warm, encouraging, and pastoral tone. It should be several paragraphs long.'),
  tags: z.array(z.string()).describe('An array of 3-5 relevant tags for the blog post.'),
});
export type GenerateBlogContentOutput = z.infer<typeof GenerateBlogContentOutputSchema>;

const blogPrompt = ai.definePrompt({
    name: 'blogPrompt',
    model: ai.model('gemini-1.5-flash'), // Use the model from your configured AI instance
    input: { schema: GenerateBlogContentInputSchema },
    output: { schema: GenerateBlogContentOutputSchema },
    prompt: `
        You are an expert content creator for a church blog. Your tone should be pastoral, encouraging, and biblically grounded.
        
        Generate a blog post based on the following title and image. The image is for thematic inspiration.

        Title: {{{title}}}
        Image: {{imageUrl}}

        Create an engaging excerpt, insightful main content, and a few relevant tags.
        Ensure the content is well-structured and easy to read.
    `,
});

const generateBlogContentFlow = ai.defineFlow(
    {
        name: 'generateBlogContentFlow',
        inputSchema: GenerateBlogContentInputSchema,
        outputSchema: GenerateBlogContentOutputSchema,
    },
    async (input) => {
        const { output } = await blogPrompt(input);
        return output!;
    }
);

export async function generateBlogContent(input: GenerateBlogContentInput): Promise<GenerateBlogContentOutput> {
    return generateBlogContentFlow(input);
}
