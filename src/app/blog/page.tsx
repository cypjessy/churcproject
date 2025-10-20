
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Edit, PlusCircle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import Image from 'next/image';
import { format } from 'date-fns';
import { ALL_POSTS, type BlogPost } from '@/lib/blog-data';
import { Badge } from '@/components/ui/badge';
import { useAdmin } from '@/contexts/admin-context';

const PostCard = ({ post }: { post: BlogPost }) => (
  <Card className="overflow-hidden bg-slate-800/50 border-slate-700 hover:border-primary/50 transition-all">
    <div className="relative h-48">
      <Image src={post.coverUrl} alt={post.title} fill style={{ objectFit: 'cover' }} />
    </div>
    <CardContent className="p-4">
       <p className="text-xs text-muted-foreground">{format(new Date(post.publishedAt), 'PPP')}</p>
       <h3 className="text-lg font-bold truncate mt-1">{post.title}</h3>
       <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{post.excerpt}</p>
       <div className="flex flex-wrap gap-2 mt-3">
          {post.tags.map(tag => <Badge key={tag} variant="secondary">{tag}</Badge>)}
       </div>
    </CardContent>
  </Card>
);

export default function BlogPage() {
  const { setCreatePostSheetOpen } = useAdmin();

  return (
    <>
      <div className="min-h-screen bg-background text-foreground p-8">
        <div className="container mx-auto">
          <div className="flex justify-between items-center mb-8">
             <h1 className="text-3xl font-bold">Church Blog</h1>
             <Button onClick={() => setCreatePostSheetOpen(true)}>
                <PlusCircle className="mr-2 h-4 w-4" />
                New Post
            </Button>
          </div>
          
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {ALL_POSTS.map(post => <PostCard key={post.id} post={post} />)}
            </div>
          
           {ALL_POSTS.length === 0 && (
              <div className="text-center py-20 border-2 border-dashed border-border rounded-lg">
                <h2 className="text-2xl font-semibold">The Blog is Coming Soon!</h2>
                <p className="text-muted-foreground mt-2">Check back later for inspiring posts and updates.</p>
              </div>
           )}

        </div>
      </div>
    </>
  );
}
