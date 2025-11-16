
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
      // 1. Get Channel Stats
      const channelResponse = await youtube.channels.list({
        part: ['statistics'],
        id: [YOUTUBE_CHANNEL_ID],
      });
      const channelStats = channelResponse.data.items?.[0]?.statistics;
      const subscribers = formatNumber(channelStats?.subscriberCount);
      const totalChannelViews = formatNumber(channelStats?.viewCount);
      const totalVideos = formatNumber(channelStats?.videoCount);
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
        // No live stream, fetch the latest 3 uploaded videos
        const latestVideoResponse = await youtube.search.list({
          part: ['snippet'],
          channelId: YOUTUBE_CHANNEL_ID,
          order: 'date',
          type: ['video'],
          maxResults: 3,
        });

        const latestVideos = latestVideoResponse.data.items;

        if (latestVideos && latestVideos.length > 0) {
            const videoData = latestVideos.map(video => ({
                id: video.id!.videoId!,
                title: video.snippet!.title || 'Untitled Sermon',
                speaker: 'Dr. Mark Keitany',
                date: video.snippet!.publishedAt ? new Date(video.snippet!.publishedAt).toISOString() : new Date().toISOString(),
                url: `https://www.youtube.com/watch?v=${video.id!.videoId}`,
            }));

          return {
            liveViewers: 0,
            totalViews: totalChannelViews,
            subscribers: subscribers,
            likes: totalChannelLikes,
            totalVideos: totalVideos,
            latestVideos: videoData,
          };
        }

        // Fallback if no videos are found
        return {
          liveViewers: 0,
          streamDuration: '00:00',
          totalViews: totalChannelViews,
          subscribers: subscribers,
          likes: totalChannelLikes,
          totalVideos: totalVideos,
          latestVideos: [],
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
