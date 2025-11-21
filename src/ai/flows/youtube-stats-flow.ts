
'use server';

import { ai } from '@/ai/genkit';
import { google } from 'googleapis';
import { z } from 'zod';

const YOUTUBE_CHANNEL_ID = 'UClJC1T28ehRu4iEOfspIIvQ';

const YoutubeStatsOutputSchema = z.object({
  totalViews: z.string().optional(),
  subscribers: z.string().optional(),
  likes: z.string().optional(),
  totalVideos: z.string().optional(),
});

type YoutubeStatsOutput = z.infer<typeof YoutubeStatsOutputSchema>;

export async function getYoutubeStats(): Promise<YoutubeStatsOutput> {
  return youtubeStatsFlow();
}

// Helper to format large numbers into K/M format
function formatNumber(numStr?: string | null): string {
  if (!numStr) return '0';
  const num = parseInt(numStr, 10);
  if (isNaN(num)) return '0';
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toString();
}

const youtubeStatsFlow = ai.defineFlow(
  {
    name: 'youtubeStatsFlow',
    outputSchema: YoutubeStatsOutputSchema,
  },
  async () => {
    const youtube = google.youtube({
      version: 'v3',
      auth: process.env.YOUTUBE_API_KEY,
    });

    const stats: Partial<YoutubeStatsOutput> = {
      totalViews: '0',
      subscribers: '0',
      likes: '0',
      totalVideos: '0',
    };

    try {
      // 1. Get Channel Statistics (subscribers, total views, total videos)
      const channelResponse = await youtube.channels.list({
        part: ['statistics'],
        id: [YOUTUBE_CHANNEL_ID],
      });
      const channelStats = channelResponse.data.items?.[0]?.statistics;

      if (channelStats) {
        stats.subscribers = formatNumber(channelStats.subscriberCount);
        stats.totalViews = formatNumber(channelStats.viewCount);
        stats.totalVideos = formatNumber(channelStats.videoCount);
      }

      // 2. Search for the most recent video to get its "like" count
      const searchResponse = await youtube.search.list({
        part: ['id'],
        channelId: YOUTUBE_CHANNEL_ID,
        order: 'date',
        type: ['video'],
        maxResults: 1,
      });
      
      const latestVideoId = searchResponse.data.items?.[0]?.id?.videoId;
      if (latestVideoId) {
        const videoResponse = await youtube.videos.list({
          part: ['statistics'],
          id: [latestVideoId],
        });
        const latestVideoStats = videoResponse.data.items?.[0]?.statistics;
        if (latestVideoStats) {
          stats.likes = formatNumber(latestVideoStats.likeCount);
        }
      }
    } catch (error: any) {
      console.error('An error occurred fetching YouTube data:', error.message);
      // Return the default stats object with 'N/A' so the UI doesn't break
      // but indicates an error.
      return {
        totalViews: 'N/A',
        subscribers: 'N/A',
        likes: 'N/A',
        totalVideos: 'N/A',
      };
    }

    return stats as YoutubeStatsOutput;
  }
);
