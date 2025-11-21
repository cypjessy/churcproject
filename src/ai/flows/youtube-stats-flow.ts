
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

    try {
      // 1. Get Channel Stats first
      const channelResponse = await youtube.channels.list({
        part: ['statistics'],
        id: [YOUTUBE_CHANNEL_ID],
      });
      const channelStats = channelResponse.data.items?.[0]?.statistics;
      
      const baseStats = {
        subscribers: formatNumber(channelStats?.subscriberCount),
        totalViews: formatNumber(channelStats?.viewCount),
        totalVideos: formatNumber(channelStats?.videoCount),
      };

      // 2. Fetch the most recent video to get its like count
      const latestVideoResponse = await youtube.search.list({
        part: ['snippet'],
        channelId: YOUTUBE_CHANNEL_ID,
        order: 'date',
        type: ['video'],
        maxResults: 3,
      });

      const latestVideos = latestVideoResponse.data.items || [];
      let latestVideoStats = null;
      if (latestVideos.length > 0 && latestVideos[0].id?.videoId) {
        const videoResponse = await youtube.videos.list({
            part: ['statistics'],
            id: [latestVideos[0].id.videoId],
        });
        latestVideoStats = videoResponse.data.items?.[0]?.statistics;
      }

      // 3. Find Live Stream
      const searchResponse = await youtube.search.list({
        part: ['snippet'],
        channelId: YOUTUBE_CHANNEL_ID,
        eventType: 'live',
        type: ['video'],
      });

      const liveStream = searchResponse.data.items?.[0];

      if (liveStream?.id?.videoId) {
        // 4. If live, get live stream details and merge with base stats
        const videoResponse = await youtube.videos.list({
          part: ['statistics', 'liveStreamingDetails', 'contentDetails'],
          id: [liveStream.id.videoId],
        });
        const videoDetails = videoResponse.data.items?.[0];
        const liveDetails = videoDetails?.liveStreamingDetails;
        const videoStats = videoDetails?.statistics;

        return {
          ...baseStats,
          liveViewers: Number(liveDetails?.concurrentViewers) || 0,
          streamDuration: formatDuration(videoDetails?.contentDetails?.duration),
          likes: formatNumber(videoStats?.likeCount), // Show live video likes
        };
      } else {
        // 5. If not live, return base stats and latest video info
        return {
          ...baseStats,
          liveViewers: 0,
          streamDuration: '00:00',
          likes: formatNumber(latestVideoStats?.likeCount),
          latestVideos: latestVideos.map(video => ({
            id: video.id!.videoId!,
            title: video.snippet!.title || 'Untitled Sermon',
            speaker: 'Dr. Mark Keitany',
            date: video.snippet!.publishedAt ? new Date(video.snippet!.publishedAt).toISOString() : new Date().toISOString(),
            url: `https://www.youtube.com/watch?v=${video.id!.videoId}`,
        })),
        };
      }
    } catch (error: any) {
      console.error('Error fetching YouTube data:', error.message);
      // In case of error, return empty/default stats to avoid crashing the dashboard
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
