
"use client";

import React from "react";
import Image from "next/image";
import { format } from "date-fns";
import { Tag, User, Calendar } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { notFound, useParams } from "next/navigation";
import { ALL_POSTS, type BlogPost } from "@/lib/blog-data";

export default function PremiumBlogPage() {
  const params = useParams();
  const slug = params.slug;
  
  const post = ALL_POSTS.find((p) => p.id === slug);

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
                    <span>{format(new Date(post.publishedAt), "PPP")}</span>
                </div>
              </div>
            </div>
        </div>
      </div>
      
      <div className="container mx-auto max-w-4xl px-6 py-12">
        <article className="prose prose-invert lg:prose-xl max-w-none text-slate-200 leading-loose">
          <p className="text-xl text-slate-300 mb-8">{post.excerpt}</p>
          <div dangerouslySetInnerHTML={{ __html: post.content.replace(/\n/g, '<br />') }} />
        </article>
      </div>

    </div>
  );
}
