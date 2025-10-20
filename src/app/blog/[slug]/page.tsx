"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { format } from "date-fns";
import { Tag, User, Calendar } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { notFound, useParams } from "next/navigation";
import { useFirestore } from "@/firebase";
import { collection, query, where, getDocs, limit } from "firebase/firestore";
import type { BlogPost } from "@/contexts/admin-context";
import { Skeleton } from "@/components/ui/skeleton";

const BlogSkeleton = () => (
    <div className="bg-slate-900 text-white min-h-screen">
      <Skeleton className="relative h-64 md:h-96 w-full" />
      <div className="container mx-auto max-w-4xl px-6 py-12">
          <Skeleton className="h-8 w-1/4 mb-4" />
          <Skeleton className="h-12 w-3/4 mb-4" />
          <div className="flex items-center gap-4 mt-4">
            <Skeleton className="h-8 w-8 rounded-full" />
            <Skeleton className="h-6 w-1/4" />
          </div>
          <div className="space-y-4 mt-8">
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-5/6" />
          </div>
      </div>
    </div>
)

export default function PremiumBlogPage() {
  const params = useParams();
  const slug = params.slug as string;
  const firestore = useFirestore();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!firestore || !slug) return;

    const fetchPost = async () => {
        setIsLoading(true);
        const postsRef = collection(firestore, 'blogPosts');
        const q = query(postsRef, where("slug", "==", slug), limit(1));
        
        try {
            const querySnapshot = await getDocs(q);
            if (querySnapshot.empty) {
                setPost(null);
            } else {
                const docData = querySnapshot.docs[0].data() as BlogPost;
                setPost({ ...docData, id: querySnapshot.docs[0].id });
            }
        } catch (error) {
            console.error("Error fetching post:", error);
            setPost(null);
        } finally {
            setIsLoading(false);
        }
    };

    fetchPost();
  }, [firestore, slug]);

  if (isLoading) {
    return <BlogSkeleton />;
  }

  if (!post) {
    notFound();
  }

  return (
    <div className="bg-slate-900 text-white min-h-screen">
      <div className="relative h-64 md:h-96">
        <Image 
          src={post.coverUrl} 
          alt={post.title} 
          fill 
          className="object-cover"
          priority 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/60 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12">
            <div className="container mx-auto max-w-4xl">
              <div className="flex flex-wrap gap-2 mb-4">
                {post.tags.map(tag => (
                  <span key={tag} className="text-xs font-bold uppercase text-primary bg-primary/10 px-2 py-1 rounded-full">{tag}</span>
                ))}
              </div>
              <h1 className="text-3xl md:text-5xl font-extrabold text-white">
                {post.title}
              </h1>
              <div className="flex items-center gap-4 mt-4 text-slate-300">
                <div className="flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={post.authorName === 'Dr. Mark Keitany' ? '/pastor.jpg' : '/default-avatar.png'} alt={post.authorName} />
                      <AvatarFallback>{post.authorName.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <span>{post.authorName}</span>
                </div>
                <span className="text-slate-500">•</span>
                <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span>{post.publishedAt ? format(post.publishedAt.toDate(), "PPP") : ''}</span>
                </div>
              </div>
            </div>
        </div>
      </div>
      
      <div className="container mx-auto max-w-4xl px-6 py-12">
        <article className="prose prose-invert lg:prose-xl max-w-none text-slate-200 leading-loose">
          <p className="text-xl text-slate-300 mb-8">{post.excerpt}</p>
          <div dangerouslySetInnerHTML={{ __html: post.content.replace(/\\n/g, '<br />') }} />
        </article>
      </div>

    </div>
  );
}
