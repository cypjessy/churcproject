
'use server';
import { config } from 'dotenv';
config();

import { initialize } from './firebase';
initialize();

import '@/ai/flows/sermon-summary-generation.ts';
import '@/ai/flows/topic-discussion-generation.ts';
import '@/ai/flows/conversational-ai-flow.ts';
import '@/ai/flows/appointment-scheduling-flow.ts';
import '@/ai/flows/chat-categorization-flow.ts';
import '@/ai/flows/dashboard-summary-flow.ts';
