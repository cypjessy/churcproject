'use client';

import { Card, CardContent } from '@/components/ui/card';
import Image from 'next/image';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { useCollection, useFirestore } from '@/firebase';
import { collection, query, where, orderBy } from 'firebase/firestore';
import { useMemo } from 'react';
import type { BlogPost } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';


const PostCard = ({ post }: { post: BlogPost }) => (
  <Card className="overflow-hidden bg-slate-800/50 border-slate-700 hover:border-primary/50 transition-all group">
    <a href={`/blog/${post.slug}`} className="block">
      <div className="relative h-48">
        <Image
          src={post.coverUrl}
          alt={post.title}
          fill
          style={{ objectFit: 'cover' }}
          className="transition-transform duration-300 group-hover:scale-105"
        />
      </div>
      <CardContent className="p-4">
        <p className="text-xs text-muted-foreground">{post.publishedAt ? format(post.publishedAt.toDate(), 'PPP') : ''}</p>
        <h3 className="text-lg font-bold truncate mt-1">{post.title}</h3>
        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{post.excerpt}</p>
        <div className="flex flex-wrap gap-2 mt-3">
          {post.tags.map(tag => <Badge key={tag} variant="secondary">{tag}</Badge>)}
        </div>
      </CardContent>
    </a>
  </Card>
);


export default function BlogPage() {
    const firestore = useFirestore();
    const blogPostsQuery = useMemo(() => {
        if (!firestore) return null;
        return query(
            collection(firestore, 'blogPosts'),
            where('isPublished', '==', true),
            orderBy('publishedAt', 'desc')
        );
    }, [firestore]);

    const { data: blogPosts, isLoading } = useCollection<BlogPost>(blogPostsQuery);

  return (
      <div className="min-h-screen bg-background text-foreground p-8">
        <div className="container mx-auto">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold">Church Blog</h1>
          </div>

          {isLoading ? (
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[...Array(3)].map((_, i) => (
                    <Card key={i} className="overflow-hidden bg-slate-800/50 border-slate-700">
                        <Skeleton className="h-48 w-full" />
                        <CardContent className="p-4 space-y-2">
                            <Skeleton className="h-4 w-1/4" />
                            <Skeleton className="h-6 w-3/4" />
                            <Skeleton className="h-8 w-full" />
                        </CardContent>
                    </Card>
                ))}
             </div>
          ) : blogPosts && blogPosts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {blogPosts.map(post => <PostCard key={post.id} post={post} />)}
            </div>
          ) : (
            <div className="text-center py-20 border-2 border-dashed border-border rounded-lg">
              <h2 className="text-2xl font-semibold">The Blog is Coming Soon!</h2>
              <p className="text-muted-foreground mt-2">Check back later for inspiring posts and updates.</p>
            </div>
          )}

        </div>
      </div>
  );
}
