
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

    let baseStats: Partial<YoutubeStatsOutput> = {
        liveViewers: 0,
        streamDuration: '00:00',
        totalViews: '0',
        subscribers: '0',
        likes: '0',
        totalVideos: '0',
        latestVideos: [],
    };

    try {
      // 1. Get Channel Stats (subscribers, total views, total videos)
      const channelResponse = await youtube.channels.list({
        part: ['statistics'],
        id: [YOUTUBE_CHANNEL_ID],
      });
      const channelStats = channelResponse.data.items?.[0]?.statistics;
      
      if (channelStats) {
        baseStats.subscribers = formatNumber(channelStats.subscriberCount);
        baseStats.totalViews = formatNumber(channelStats.viewCount);
        baseStats.totalVideos = formatNumber(channelStats.videoCount);
      }

      // 2. Fetch the most recent videos
      const searchResponse = await youtube.search.list({
        part: ['snippet'],
        channelId: YOUTUBE_CHANNEL_ID,
        order: 'date',
        type: ['video'],
        maxResults: 3,
      });

      const latestVideos = searchResponse.data.items || [];
      if (latestVideos.length > 0) {
        baseStats.latestVideos = latestVideos.map(video => ({
            id: video.id!.videoId!,
            title: video.snippet!.title || 'Untitled Sermon',
            speaker: 'Dr. Mark Keitany',
            date: video.snippet!.publishedAt ? new Date(video.snippet!.publishedAt).toISOString() : new Date().toISOString(),
            url: `https://www.youtube.com/watch?v=${video.id!.videoId}`,
        }));

        // 3. Get likes for the single most recent video
        const videoResponse = await youtube.videos.list({
            part: ['statistics'],
            id: [latestVideos[0].id!.videoId!],
        });
        const latestVideoStats = videoResponse.data.items?.[0]?.statistics;
        if (latestVideoStats) {
            baseStats.likes = formatNumber(latestVideoStats.likeCount);
        }
      }

      // 4. Check for a live stream
      const liveSearchResponse = await youtube.search.list({
        part: ['snippet'],
        channelId: YOUTUBE_CHANNEL_ID,
        eventType: 'live',
        type: ['video'],
        maxResults: 1,
      });

      const liveStream = liveSearchResponse.data.items?.[0];

      if (liveStream?.id?.videoId) {
        // If live, get specific live details
        const liveVideoResponse = await youtube.videos.list({
          part: ['liveStreamingDetails', 'contentDetails'],
          id: [liveStream.id.videoId],
        });
        const videoDetails = liveVideoResponse.data.items?.[0];
        if (videoDetails?.liveStreamingDetails) {
            baseStats.liveViewers = Number(videoDetails.liveStreamingDetails.concurrentViewers) || 0;
            // The like count for the live video might be more relevant if live
            const liveStatsResponse = await youtube.videos.list({ part: ['statistics'], id: [liveStream.id.videoId] });
            const liveStats = liveStatsResponse.data.items?.[0]?.statistics;
            if (liveStats) {
                baseStats.likes = formatNumber(liveStats.likeCount);
            }
        }
      }

      return baseStats as YoutubeStatsOutput;

    } catch (error: any) {
      console.error('Error fetching YouTube data:', error.message);
      // Return whatever we have, or the default object if the first call failed.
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
  }
);

// Helper functions
function formatNumber(numStr?: string | null): string {
  if (!numStr) return '0';
  const num = parseInt(numStr, 10);
  if (isNaN(num)) return '0';
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toString();
}

function formatDuration(isoDuration?: string | null): string {
    if (!isoDuration) return '00:00';
    const match = isoDuration.match(/PT(\d+H)?(\d+M)?(\d+S)?/);
    if (!match) return '00:00';

    const hours = parseInt(match[1] || '0', 10);
    const minutes = parseInt(match[2] || '0', 10);
    const seconds = parseInt(match[3] || '0', 10);

    const h = String(hours).padStart(2, '0');
    const m = String(minutes).padStart(2, '0');
    const s = String(seconds).padStart(2, '0');
    
    if (hours > 0) {
        return `${h}:${m}:${s}`;
    }
    return `${m}:${s}`;
}
