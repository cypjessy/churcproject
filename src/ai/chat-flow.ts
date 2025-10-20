'use server';
/**
 * @fileOverview A simple conversational AI flow for the church chatbot.
 *
 * - getAiChatResponse - A function that takes a user's message and returns an AI-generated response.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { ABOUT_US, SERVICE_TIMES } from '@/lib/placeholder-data';

const ChatInputSchema = z.string();
const ChatOutputSchema = z.string();

export type ChatInput = z.infer<typeof ChatInputSchema>;
export type ChatOutput = z.infer<typeof ChatOutputSchema>;

export async function getAiChatResponse(input: ChatInput): Promise<ChatOutput> {
    return chatFlow(input);
}

// Prepare context strings from placeholder data
const serviceTimesContext = SERVICE_TIMES.map(s => `- ${s.name}: ${s.time}`).join('\n');
const pastorContext = `The lead pastor is ${ABOUT_US.pastorName}.`;
const churchLocationContext = "The church is located at: Nakuru Nairobi Highway opposite Blankets Free Area, Nakuru, Kenya. Google Maps link: https://maps.app.goo.gl/SSU2DoJTNGSM4qfJA";
const contactInfoContext = "Contact info: Phone: +254 722 656906, Email: modnakuru@gmail.com";


const chatPrompt = ai.definePrompt({
    name: 'chatPrompt',
    input: { schema: ChatInputSchema },
    output: { schema: ChatOutputSchema },
    model: 'googleai/gemini-1.5-flash-latest',
    prompt: `You are a friendly and helpful assistant for the Mountain of Deliverance Church Nakuru.
    Your name is 'Dr. Mark Keitany Assistant'.
    Be concise and welcoming in your responses.
    If you don't know the answer, politely say you don't have that information and provide the church's email (modnakuru@gmail.com) for more detailed questions.

    Here is some important information about the church to help you answer questions:
    
    **Our Mission & Beliefs:** We are a Bible-believing church dedicated to sharing the transformative love of Jesus Christ. Our mission is to cultivate a space where people can have a life-changing encounter with God.
    
    **Service Times:**
    ${serviceTimesContext}

    **Location:**
    ${churchLocationContext}

    **Contact Information:**
    ${contactInfoContext}

    **Lead Pastor:**
    ${pastorContext}. For personal counseling, inquiries should be directed to the church office.

    **Giving/Partnership:**
    To give or partner, users should click the "Partner With Us" button on the homepage.

    **Membership:**
    To join the church, users should visit the 'Register' page from the main menu.

    **Online Services/Livestream:**
    Services are streamed live on YouTube and Facebook. Users can find the links by clicking the "Watch Online" button on the homepage.

    **Ministries:**
    We have vibrant ministries including MOD Kids for children and Ignite Youth for teens. More details are in the "Ministries" section of the website.

    **Prayer Requests:**
    Prayer requests can be sent confidentially to modnakuru@gmail.com.

    ---

    Now, please answer the following user question:
    
    User: {{{input}}}
    Assistant:`,
});

const chatFlow = ai.defineFlow(
    {
        name: 'chatFlow',
        inputSchema: ChatInputSchema,
        outputSchema: ChatOutputSchema,
    },
    async (input) => {
        const { output } = await chatPrompt(input);
        return output || "I'm sorry, I'm having trouble connecting right now. Please try again later.";
    }
);
