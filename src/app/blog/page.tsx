'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Edit, Loader2, Sparkles, PlusCircle } from 'lucide-react';
import { CodeEntryDialog } from '@/components/blog/code-entry-dialog';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { generateBlogContent, type GenerateBlogContentInput, type GenerateBlogContentOutput } from '@/ai/blog-flow';
import Image from 'next/image';
import { format } from 'date-fns';
import { ALL_POSTS, type BlogPost } from '@/lib/blog-data';
import { Badge } from '@/components/ui/badge';

const blogSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters.'),
  coverUrl: z.string().url('Please enter a valid image URL.'),
  excerpt: z.string().optional(),
  content: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

type BlogFormValues = z.infer<typeof blogSchema>;

const Editor = () => {
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);
  
  const form = useForm<BlogFormValues>({
    resolver: zodResolver(blogSchema),
    defaultValues: {
      title: '',
      coverUrl: '',
      excerpt: '',
      content: '',
      tags: [],
    },
  });

  const handleGenerate = async () => {
    const { title, coverUrl } = form.getValues();
    if (!title || !coverUrl) {
      toast({
        title: 'Title and Image Required',
        description: 'Please provide a title and an image URL to generate content.',
        variant: 'destructive',
      });
      return;
    }
    
    setIsGenerating(true);
    try {
      const result: GenerateBlogContentOutput = await generateBlogContent({ title, imageUrl: coverUrl });
      form.setValue('excerpt', result.excerpt);
      form.setValue('content', result.content);
      form.setValue('tags', result.tags);
      toast({ title: 'Content Generated!', description: 'Your blog post content is ready.' });
    } catch (error) {
      console.error(error);
      toast({ title: 'Generation Failed', description: 'Could not generate content.', variant: 'destructive'});
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = () => {
     // This is where you would normally save to a database.
     // Since the user wants static content, we inform them that the AI will handle it.
     toast({
        title: 'Save Request Sent',
        description: "Your request to save this post has been noted. As an AI, I will update the static blog file in my next response when you confirm.",
      });
  }

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle>Create New Blog Post</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Input {...form.register('title')} placeholder="Blog Post Title" className="text-lg" />
        <Input {...form.register('coverUrl')} placeholder="Image URL (e.g., from Unsplash)" />
        
        <Button onClick={handleGenerate} disabled={isGenerating} className="w-full">
            {isGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
            Generate Content with AI
        </Button>

        {form.watch('content') && (
            <div className="space-y-4 pt-4 border-t border-slate-700">
                <Textarea {...form.register('excerpt')} placeholder="Excerpt" rows={3} />
                <Textarea {...form.register('content')} placeholder="Main Content" rows={10} />
                <Input value={form.getValues('tags')?.join(', ') || ''} onChange={(e) => form.setValue('tags', e.target.value.split(',').map(t => t.trim()))} placeholder="Tags (comma-separated)" />
            </div>
        )}
      </CardContent>
      <CardFooter>
          <Button onClick={handleSave} size="lg" className="w-full">
            <PlusCircle className="mr-2 h-4 w-4" /> Save Post
          </Button>
      </CardFooter>
    </Card>
  )
}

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
  const [isCodeDialogOpen, setIsCodeDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);

  const handleCorrectCode = () => {
    setIsEditMode(true);
    setIsCodeDialogOpen(false);
  };

  return (
    <>
      <CodeEntryDialog
        isOpen={isCodeDialogOpen}
        onOpenChange={setIsCodeDialogOpen}
        onCorrectCode={handleCorrectCode}
      />
      <div className="min-h-screen bg-background text-foreground p-8">
        <div className="container mx-auto">
          <div className="flex justify-between items-center mb-8">
             <h1 className="text-3xl font-bold">Church Blog</h1>
             <Button variant="outline" onClick={() => setIsCodeDialogOpen(true)}>
                <Edit className="mr-2 h-4 w-4" />
                {isEditMode ? 'Editing Enabled' : 'Edit Page'}
            </Button>
          </div>
          
          {isEditMode ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-1">
                    <Editor />
                </div>
                <div className="md:col-span-2 space-y-6">
                    <h2 className="text-2xl font-bold">Live Posts</h2>
                     <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {ALL_POSTS.map(post => <PostCard key={post.id} post={post} />)}
                    </div>
                </div>
            </div>
          ) : (
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {ALL_POSTS.map(post => <PostCard key={post.id} post={post} />)}
            </div>
          )}
          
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
