
'use client';

import { Card, CardContent } from '@/components/ui/card';
import Image from 'next/image';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { useCollection, useFirestore } from '@/firebase';
import { collection, query, where, orderBy, doc, deleteDoc } from 'firebase/firestore';
import { useMemo, useState, useEffect } from 'react';
import type { BlogPost } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Edit, Trash, PlusCircle } from 'lucide-react';
import { CodeEntryDialog } from '@/app/blog/code-entry-dialog';
import { CreatePostDialog } from '@/app/blog/create-post-dialog';
import { EditPostDialog } from '@/app/blog/edit-post-dialog';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

const PostCard = ({ post, isEditMode, onEdit, onDelete }: { post: BlogPost, isEditMode: boolean, onEdit: (post: BlogPost) => void, onDelete: () => void }) => (
  <Card className="overflow-hidden bg-slate-800/50 border-slate-700 hover:border-primary/50 transition-all group">
    <div className="relative">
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
      </a>
      {isEditMode && (
        <div className="absolute top-2 right-2 flex gap-2">
          <Button size="icon" variant="outline" className="h-8 w-8 bg-black/50" onClick={() => onEdit(post)}><Edit className="h-4 w-4" /></Button>
           <AlertDialogTrigger asChild>
             <Button size="icon" variant="destructive" className="h-8 w-8 bg-black/50" onClick={onDelete}><Trash className="h-4 w-4" /></Button>
           </AlertDialogTrigger>
        </div>
      )}
    </div>
    <CardContent className="p-4">
      <p className="text-xs text-muted-foreground">{post.publishedAt ? format(post.publishedAt.toDate(), 'PPP') : ''}</p>
      <h3 className="text-lg font-bold truncate mt-1">{post.title}</h3>
      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{post.excerpt}</p>
      <div className="flex flex-wrap gap-2 mt-3">
        {post.tags.map(tag => <Badge key={tag} variant="secondary">{tag}</Badge>)}
      </div>
    </CardContent>
  </Card>
);

export default function BlogPage() {
    const firestore = useFirestore();
    const { toast } = useToast();
    const [isEditMode, setIsEditMode] = useState(false);
    const [isCodeEntryOpen, setCodeEntryOpen] = useState(false);
    const [isCreatePostOpen, setCreatePostOpen] = useState(false);
    const [isEditPostOpen, setEditPostOpen] = useState(false);
    const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
    const [postToDelete, setPostToDelete] = useState<BlogPost | null>(null);
    const [hasMounted, setHasMounted] = useState(false);

    useEffect(() => {
        setHasMounted(true);
    }, []);

    const blogPostsQuery = useMemo(() => {
        if (!firestore) return null;
        return query(
            collection(firestore, 'blogPosts'),
            where('isPublished', '==', true),
            orderBy('publishedAt', 'desc')
        );
    }, [firestore]);

    const { data: blogPosts, isLoading } = useCollection<BlogPost>(blogPostsQuery);

    const handleEdit = (post: BlogPost) => {
      setSelectedPost(post);
      setEditPostOpen(true);
    };
    
    const handleDeleteTrigger = (post: BlogPost) => {
      setPostToDelete(post);
    }

    const handleDelete = async () => {
      if (!firestore || !postToDelete) return;
      try {
        await deleteDoc(doc(firestore, 'blogPosts', postToDelete.id));
        toast({ title: "Post Deleted" });
      } catch (error: any) {
        toast({ title: "Error deleting post", description: error.message, variant: 'destructive' });
      } finally {
        setPostToDelete(null);
      }
    };
    
    const renderSkeletons = () => (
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
    );
    
    return (
      <>
        <CodeEntryDialog 
          open={isCodeEntryOpen}
          onOpenChange={setCodeEntryOpen}
          onCorrectCode={() => setIsEditMode(true)}
        />
        <CreatePostDialog
          isOpen={isCreatePostOpen}
          onOpenChange={setCreatePostOpen}
        />
        {selectedPost && (
          <EditPostDialog
            isOpen={isEditPostOpen}
            onOpenChange={setEditPostOpen}
            post={selectedPost}
          />
        )}
        <div className="min-h-screen bg-background text-foreground p-8">
          <div className="container mx-auto">
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-3xl font-bold">Church Blog</h1>
              <Button onClick={() => isEditMode ? setIsEditMode(false) : setCodeEntryOpen(true)}>
                {isEditMode ? 'Exit Edit Mode' : 'Edit Page'}
              </Button>
            </div>

            {isEditMode && (
              <div className="mb-8">
                  <Button onClick={() => setCreatePostOpen(true)}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Create New Post
                  </Button>
              </div>
            )}
            
            <AlertDialog>
              {
                !hasMounted || isLoading ? renderSkeletons() : 
                blogPosts && blogPosts.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {blogPosts.map(post => (
                           <PostCard 
                              key={post.id} 
                              post={post} 
                              isEditMode={isEditMode}
                              onEdit={handleEdit}
                              onDelete={() => handleDeleteTrigger(post)}
                            />
                        ))}
                    </div>
                ) : (
                  <div className="text-center py-20 border-2 border-dashed border-border rounded-lg">
                    <h2 className="text-2xl font-semibold">The Blog is Coming Soon!</h2>
                    <p className="text-muted-foreground mt-2">Check back later for inspiring posts and updates.</p>
                  </div>
                )
              }
               <AlertDialogContent>
                  <AlertDialogHeader>
                      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                          This action cannot be undone and will permanently delete this post.
                      </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                      <AlertDialogCancel onClick={() => setPostToDelete(null)}>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
                          Delete
                      </AlertDialogAction>
                  </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </>
    );
}

