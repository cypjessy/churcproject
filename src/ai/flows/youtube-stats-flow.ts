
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
      // 1. Get Channel Stats
      const channelResponse = await youtube.channels.list({
        part: ['statistics'],
        id: [YOUTUBE_CHANNEL_ID],
      });
      const channelStats = channelResponse.data.items?.[0]?.statistics;
      const subscribers = formatNumber(channelStats?.subscriberCount);
      const totalChannelViews = formatNumber(channelStats?.viewCount);
      const totalVideos = formatNumber(channelStats?.videoCount);
      // YouTube API doesn't provide total channel likes. We use videoCount as a proxy or another meaningful metric.
      const totalChannelLikes = totalVideos;

      // 2. Find Live Stream
      const searchResponse = await youtube.search.list({
        part: ['snippet'],
        channelId: YOUTUBE_CHANNEL_ID,
        eventType: 'live',
        type: ['video'],
      });

      const liveStream = searchResponse.data.items?.[0];

      if (liveStream?.id?.videoId) {
        // 3. Get Live Stream Details
        const videoResponse = await youtube.videos.list({
          part: ['statistics', 'liveStreamingDetails', 'contentDetails'],
          id: [liveStream.id.videoId],
        });
        const videoDetails = videoResponse.data.items?.[0];
        const liveDetails = videoDetails?.liveStreamingDetails;
        const videoStats = videoDetails?.statistics;
        const duration = formatDuration(videoDetails?.contentDetails?.duration);

        return {
          liveViewers: Number(liveDetails?.concurrentViewers) || 0,
          streamDuration: duration,
          totalViews: formatNumber(videoStats?.viewCount), // Show live video views
          subscribers: subscribers,
          likes: formatNumber(videoStats?.likeCount), // Show live video likes
          totalVideos: totalVideos,
        };
      } else {
        // No live stream, return channel stats
        return {
          liveViewers: 0,
          streamDuration: '00:00',
          totalViews: totalChannelViews, // Fallback to total channel views
          subscribers: subscribers,
          likes: totalChannelLikes, // Fallback to total channel video count as a proxy for engagement
          totalVideos: totalVideos,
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
