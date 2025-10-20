
'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import Image from 'next/image';
import { format } from 'date-fns';
import { ALL_POSTS, type BlogPost } from '@/lib/blog-data';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Edit, Save } from 'lucide-react';
import { CodeEntryDialog } from '@/components/blog/code-entry-dialog';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

const PostCard = ({ post }: { post: BlogPost }) => (
  <Card className="overflow-hidden bg-slate-800/50 border-slate-700 hover:border-primary/50 transition-all group">
    <a href={`/blog/${post.id}`} className="block">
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
        <p className="text-xs text-muted-foreground">{format(new Date(post.publishedAt), 'PPP')}</p>
        <h3 className="text-lg font-bold truncate mt-1">{post.title}</h3>
        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{post.excerpt}</p>
        <div className="flex flex-wrap gap-2 mt-3">
          {post.tags.map(tag => <Badge key={tag} variant="secondary">{tag}</Badge>)}
        </div>
      </CardContent>
    </a>
  </Card>
);

const NewPostEditor = ({ onSave }: { onSave: (post: Omit<BlogPost, 'id' | 'publishedAt'>) => void }) => {
  const [title, setTitle] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');
  const [authorName, setAuthorName] = useState('Dr. Mark Keitany');

  const handleSave = () => {
    onSave({
      title,
      coverUrl,
      excerpt,
      content,
      tags: tags.split(',').map(t => t.trim()),
      authorName,
    });
    // Clear fields
    setTitle('');
    setCoverUrl('');
    setExcerpt('');
    setContent('');
    setTags('');
  };

  return (
    <Card className="bg-slate-800/50 border-primary/50 p-6 space-y-4">
      <h2 className="text-2xl font-bold">Create New Post</h2>
      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Post Title" />
      </div>
       <div className="space-y-2">
        <Label htmlFor="coverUrl">Cover Image URL</Label>
        <Input id="coverUrl" value={coverUrl} onChange={(e) => setCoverUrl(e.target.value)} placeholder="https://example.com/image.jpg" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="excerpt">Excerpt</Label>
        <Textarea id="excerpt" value={excerpt} onChange={(e) => setExcerpt(e.target.value)} placeholder="A short summary of the post." />
      </div>
      <div className="space-y-2">
        <Label htmlFor="content">Content</Label>
        <Textarea id="content" value={content} onChange={(e) => setContent(e.target.value)} placeholder="Write your full blog post here." rows={10} />
      </div>
       <div className="space-y-2">
        <Label htmlFor="tags">Tags (comma-separated)</Label>
        <Input id="tags" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="e.g., Faith, Community, News" />
      </div>
      <Button onClick={handleSave}>
        <Save className="mr-2 h-4 w-4" />
        Save Post
      </Button>
    </Card>
  )
}

export default function BlogPage() {
  const [isEditMode, setIsEditMode] = useState(false);
  const [isDialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();
  
  const handleSavePost = (newPostData: Omit<BlogPost, 'id' | 'publishedAt'>) => {
    console.log("New Post would be saved here:", newPostData);
    toast({
      title: "Action Not Implemented",
      description: "Saving to the static file from the client is not supported. This would require a backend.",
      variant: 'destructive',
    });
  }

  return (
    <>
      <CodeEntryDialog 
        isOpen={isDialogOpen}
        onOpenChange={setDialogOpen}
        onCorrectCode={() => setIsEditMode(true)}
      />
      <div className="min-h-screen bg-background text-foreground p-8">
        <div className="container mx-auto">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold">Church Blog</h1>
            <Button variant="outline" onClick={() => {
              if (isEditMode) {
                setIsEditMode(false);
              } else {
                setDialogOpen(true);
              }
            }}>
              <Edit className="mr-2 h-4 w-4" />
              {isEditMode ? 'Exit Edit Mode' : 'Edit Page'}
            </Button>
          </div>

          {isEditMode && (
            <div className="mb-12">
              <NewPostEditor onSave={handleSavePost} />
            </div>
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {ALL_POSTS.map(post => <PostCard key={post.id} post={post} />)}
          </div>
            
          {ALL_POSTS.length === 0 && !isEditMode && (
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
