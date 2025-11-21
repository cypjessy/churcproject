
'use server';

import { ai } from '@/ai/genkit';
import { google } from 'googleapis';
import { z } from 'zod';

const YOUTUBE_CHANNEL_ID = 'UClJC1T28ehRu4iEOfspIIvQ';

const YoutubeStatsOutputSchema = z.object({
  liveViewers: z.number().optional(),
  streamDuration: z.string().optional(),
  totalViews: z.string().optional(),
  subscribers: z.string().optional(),
  likes: z.string().optional(),
  totalVideos: z.string().optional(),
  latestVideos: z.array(z.object({
    id: z.string(),
    title: z.string(),
    speaker: z.string(),
    date: z.string(),
    url: z.string(),
  })).optional(),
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
      liveViewers: 0,
      streamDuration: '00:00',
      totalViews: '0',
      subscribers: '0',
      likes: '0',
      totalVideos: '0',
      latestVideos: [],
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

      // 2. Search for the most recent videos to get the latest video for likes
      const searchResponse = await youtube.search.list({
        part: ['snippet'],
        channelId: YOUTUBE_CHANNEL_ID,
        order: 'date',
        type: ['video'],
        maxResults: 3,
      });
      
      const latestVideos = searchResponse.data.items || [];
      if (latestVideos.length > 0 && latestVideos[0].id?.videoId) {
        const videoResponse = await youtube.videos.list({
          part: ['statistics'],
          id: [latestVideos[0].id.videoId],
        });
        const latestVideoStats = videoResponse.data.items?.[0]?.statistics;
        if (latestVideoStats) {
          stats.likes = formatNumber(latestVideoStats.likeCount);
        }
      }

      // 3. Check for a live stream separately
      try {
        const liveSearchResponse = await youtube.search.list({
          part: ['id'],
          channelId: YOUTUBE_CHANNEL_ID,
          eventType: 'live',
          type: ['video'],
          maxResults: 1,
        });
        
        const liveStream = liveSearchResponse.data.items?.[0];
        if (liveStream?.id?.videoId) {
          const liveVideoResponse = await youtube.videos.list({
            part: ['liveStreamingDetails'],
            id: [liveStream.id.videoId],
          });
          const liveDetails = liveVideoResponse.data.items?.[0]?.liveStreamingDetails;
          if (liveDetails) {
            stats.liveViewers = Number(liveDetails.concurrentViewers) || 0;
          }
        }
      } catch (liveError) {
        console.warn('Could not fetch live stream data:', liveError);
        // Don't throw, just proceed with the stats we have
      }

    } catch (error: any) {
      console.error('An error occurred fetching YouTube data:', error.message);
      // Return the default stats object so the UI doesn't break
      return {
        liveViewers: 0,
        streamDuration: '00:00',
        totalViews: 'N/A',
        subscribers: 'N/A',
        likes: 'N/A',
        totalVideos: 'N/A',
        latestVideos: [],
      };
    }

    return stats as YoutubeStatsOutput;
  }
);
