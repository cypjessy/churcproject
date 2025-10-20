
export type BlogPost = {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  coverUrl: string;
  authorName: string;
  tags: string[];
  publishedAt: string; // ISO Date String
};

// This file acts as a static database for blog posts.
export const ALL_POSTS: BlogPost[] = [
  {
    id: 'welcome-to-our-new-blog',
    title: 'Welcome to Our New Blog!',
    excerpt: 'We are thrilled to launch this new space to share encouragement, news, and inspiration with our church family and beyond.',
    content: 'This is the very first post on our new blog! We hope this becomes a place of encouragement and connection for everyone.\n\nHere, we will share sermon recaps, ministry updates, and devotionals to help you in your walk with Christ. Stay tuned for more content coming soon!',
    coverUrl: 'https://images.unsplash.com/photo-1488998427799-e3362cec87c3?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    authorName: 'Dr. Mark Keitany',
    tags: ['Welcome', 'Church News', 'Community'],
    publishedAt: '2024-10-26T10:00:00Z',
  },
];
