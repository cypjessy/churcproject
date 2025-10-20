'use client';

import { useAdmin } from '@/contexts/admin-context';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, Edit, Trash2, Eye, EyeOff, Newspaper } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { format } from 'date-fns';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
} from "@/components/ui/alert-dialog";
import { useToast } from '@/hooks/use-toast';
import { useFirestore } from '@/firebase';
import { doc, deleteDoc, updateDoc } from 'firebase/firestore';
import type { BlogPost } from '@/contexts/admin-context';

export function BlogPostsList() {
    const { blogPosts, isLoading, setEditPostSheetOpen, setSelectedPost } = useAdmin();
    const { toast } = useToast();
    const firestore = useFirestore();

    const handleEdit = (post: BlogPost) => {
        setSelectedPost(post);
        setEditPostSheetOpen(true);
    }

    const handleDelete = async (postId: string) => {
        if (!firestore) return;
        try {
            await deleteDoc(doc(firestore, 'blogPosts', postId));
            toast({ title: "Post Deleted", description: "The blog post has been removed." });
        } catch (error: any) {
            toast({ title: "Error", description: error.message, variant: "destructive" });
        }
    }

    const handleTogglePublish = async (post: BlogPost) => {
       if (!firestore) return;
        try {
            const postRef = doc(firestore, 'blogPosts', post.id);
            await updateDoc(postRef, { isPublished: !post.isPublished });
            toast({ title: `Post ${post.isPublished ? 'Unpublished' : 'Published'}` });
        } catch (error: any) {
            toast({ title: "Error", description: error.message, variant: "destructive" });
        }
    }

    if (isLoading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-96" />)}
            </div>
        )
    }

    if (!blogPosts || blogPosts.length === 0) {
        return (
            <div className="text-center py-20 border-2 border-dashed border-border rounded-lg">
                <Newspaper className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold text-foreground">No Blog Posts Yet</h3>
                <p className="mt-1 text-sm text-muted-foreground">Click "New Post" to get started.</p>
            </div>
        )
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogPosts.map(post => (
                <Card key={post.id} className="overflow-hidden group">
                    <div className="relative h-48">
                        <Image 
                            src={post.coverUrl || 'https://picsum.photos/seed/1/600/400'} 
                            alt={post.title} 
                            fill 
                            style={{ objectFit: 'cover' }}
                            className="transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="absolute top-2 right-2">
                             <AlertDialog>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="icon" className="h-8 w-8 bg-black/50 hover:bg-black/70 text-white">
                                            <MoreHorizontal />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent>
                                        <DropdownMenuItem onSelect={() => handleEdit(post)}>
                                            <Edit className="mr-2 h-4 w-4" /> Edit
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onSelect={() => handleTogglePublish(post)}>
                                            {post.isPublished ? (
                                                <><EyeOff className="mr-2 h-4 w-4" /> Unpublish</>
                                            ) : (
                                                <><Eye className="mr-2 h-4 w-4" /> Publish</>
                                            )}
                                        </DropdownMenuItem>
                                        <AlertDialogTrigger asChild>
                                            <DropdownMenuItem className="text-destructive focus:text-destructive">
                                                <Trash2 className="mr-2 h-4 w-4" /> Delete
                                            </DropdownMenuItem>
                                        </AlertDialogTrigger>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>Delete "{post.title}"?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            This action cannot be undone and will permanently delete this post.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => handleDelete(post.id)} className="bg-destructive hover:bg-destructive/90">
                                            Delete
                                        </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </div>
                    </div>
                    <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                            <Badge variant={post.isPublished ? 'default' : 'secondary'}>
                                {post.isPublished ? 'Published' : 'Draft'}
                            </Badge>
                             <div className="text-xs text-muted-foreground">
                                {post.publishedAt && format(post.publishedAt.toDate(), 'PPP')}
                            </div>
                        </div>
                        <h3 className="text-lg font-bold mt-2 truncate">{post.title}</h3>
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{post.excerpt}</p>
                         <div className="flex flex-wrap gap-2 mt-3">
                            {post.tags?.map((tag: string) => <Badge key={tag} variant="outline">{tag}</Badge>)}
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    )
}
