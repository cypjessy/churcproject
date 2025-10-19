
"use client";

import React, { useEffect, useState, useMemo } from "react";
import Image from "next/image";
import { format } from "date-fns";
import { Search, Tag, User, Calendar, Mail, Heart, Newspaper } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, where, orderBy, Timestamp } from 'firebase/firestore';
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type Post = {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  tags: string[];
  coverUrl?: string;
  publishedAt: Timestamp;
  isPublished: boolean;
};

export default function PremiumBlogPage() {
  const firestore = useFirestore();
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);
  
  const postsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(
        collection(firestore, 'blogPosts'), 
        where('isPublished', '==', true),
        orderBy('publishedAt', 'desc')
    );
  }, [firestore]);

  const { data: posts, isLoading } = useCollection<Post>(postsQuery);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState("latest");
  const [activePost, setActivePost] = useState<Post | null>(null);
  const [page, setPage] = useState(1);
  const perPage = 6;

  const allTags = useMemo(() => {
    if (!posts) return [];
    return Array.from(new Set(posts.flatMap((p) => p.tags)));
  }, [posts]);

  const filteredPosts = useMemo(() => {
    if (!posts) return [];
    return posts
        .filter((p) => (selectedTag ? p.tags.includes(selectedTag) : true))
        .filter((p) => (searchQuery ? (p.title + p.excerpt + p.authorName).toLowerCase().includes(searchQuery.toLowerCase()) : true))
        .sort((a, b) => {
            if (sortBy === 'latest') return b.publishedAt.toMillis() - a.publishedAt.toMillis();
            // Popularity sorting can be added if views are tracked
            return 0;
        });
  }, [posts, selectedTag, searchQuery, sortBy]);

  const pagedPosts = useMemo(() => {
    return filteredPosts.slice((page - 1) * perPage, page * perPage);
  }, [filteredPosts, page, perPage]);

  const totalPages = Math.ceil(filteredPosts.length / perPage) || 1;
  
  const featuredPost = useMemo(() => {
    if (!filteredPosts || filteredPosts.length === 0) return null;
    return filteredPosts[0];
  }, [filteredPosts]);

  return (
    <div className="bg-slate-900 text-white min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <header className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
            <div>
            <h1 className="text-4xl font-extrabold tracking-tight">Dr. Mark Keitany's Blog</h1>
            <p className="text-lg text-slate-400 mt-1">Sermons, reflections, events and church news.</p>
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto">
                <div className="hidden md:flex items-center gap-2 bg-slate-800 rounded-lg px-3 py-1 border border-slate-700">
                    <Search className="w-5 h-5 text-slate-500" />
                    <Input 
                        value={searchQuery} 
                        onChange={(e) => setSearchQuery(e.target.value)} 
                        placeholder="Search posts..."
                        className="bg-transparent border-0 focus-visible:ring-0 text-white"
                    />
                </div>
                 {hasMounted && (
                    <Select onValueChange={(val) => setSortBy(val)} defaultValue="latest">
                        <SelectTrigger className="w-40 bg-slate-800 border-slate-700">
                        <SelectValue placeholder="Sort" />
                        </SelectTrigger>
                        <SelectContent>
                        <SelectItem value="latest">Latest</SelectItem>
                        <SelectItem value="popular">Most Popular</SelectItem>
                        </SelectContent>
                    </Select>
                 )}
            </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <main className="lg:col-span-3 space-y-6">
                {isLoading && !featuredPost ? (
                    <Skeleton className="h-96 w-full rounded-xl bg-slate-800"/>
                ) : featuredPost && (
                    <Card className="overflow-hidden bg-slate-800/50 border-slate-700/50 group cursor-pointer" onClick={() => setActivePost(featuredPost)}>
                        <div className="relative h-56 md:h-80">
                            <Image src={featuredPost.coverUrl || "/cover.jpg"} alt={featuredPost.title} fill style={{ objectFit: "cover" }} className="transition-transform duration-300 group-hover:scale-105" />
                        </div>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-3xl font-bold text-white group-hover:text-primary transition">{featuredPost.title}</h2>
                                <p className="text-md text-slate-400 mt-2">{featuredPost.excerpt}</p>
                            </div>
                            </div>
                        </CardContent>
                        <CardFooter className="p-6 flex items-center justify-between w-full">
                            <div className="flex items-center gap-3">
                                <Avatar>
                                    <AvatarImage src={featuredPost.authorAvatar || "/avatar.png"} alt={featuredPost.authorName} />
                                    <AvatarFallback>{featuredPost.authorName.split(" ")[0][0]}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <div className="text-sm font-medium text-white">{featuredPost.authorName}</div>
                                    <div className="text-xs text-slate-500">{format(featuredPost.publishedAt.toDate(), "PPP")}</div>
                                </div>
                            </div>
                        </CardFooter>
                    </Card>
                )}
                
                {isLoading ? (
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-80 w-full bg-slate-800 rounded-xl" />)}
                    </div>
                ) : pagedPosts.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {pagedPosts.map((p) => (
                        <Card key={p.id} className="overflow-hidden flex flex-col group bg-slate-800/50 border-slate-700/50" onClick={() => setActivePost(p)}>
                            <div className="relative h-48">
                            <Image src={p.coverUrl || "/cover.jpg"} alt={p.title} fill style={{ objectFit: "cover" }} className="transition-transform duration-300 group-hover:scale-105" />
                            </div>
                            <CardContent className="p-4 flex-grow">
                                <div className="flex flex-col h-full">
                                    <div className="flex-grow">
                                    <div className="flex items-center gap-2 text-xs text-slate-500">
                                        <span className="inline-flex items-center gap-1"><Tag className="w-3 h-3" /> {p.tags.join(", ")}</span>
                                    </div>
                                    <h3 className="text-lg font-semibold mt-2 text-white group-hover:text-primary transition">{p.title}</h3>
                                    </div>
                                    <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                                    <div className="flex items-center gap-2">
                                        <User className="w-3 h-3" /> {p.authorName}
                                    </div>
                                    <span>{format(p.publishedAt.toDate(), "MMM d, yyyy")}</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                        ))}
                    </div>
                ) : (
                     <Card className="lg:col-span-3 text-center py-20 bg-slate-800/50 border-slate-700/50">
                        <CardContent>
                            <Newspaper className="h-16 w-16 text-slate-500 mx-auto mb-4" />
                            <h3 className="text-xl font-semibold text-white">No Posts Found</h3>
                            <p className="text-slate-400 mt-2">Try adjusting your search or filter.</p>
                        </CardContent>
                    </Card>
                )}

                {totalPages > 1 && (
                    <div className="flex items-center justify-between mt-8">
                    <div className="text-sm text-slate-500">Page {page} of {totalPages}</div>
                    <div className="flex items-center gap-2">
                        <Button variant="outline" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>Prev</Button>
                        <Button variant="outline" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}>Next</Button>
                    </div>
                    </div>
                )}
            </main>

            <aside className="lg:sticky lg:top-24 space-y-6 self-start">
            <Card className="bg-slate-800/50 border-slate-700/50">
                <CardContent className="p-4">
                <h4 className="font-semibold mb-3 text-white">Categories</h4>
                <div className="flex flex-wrap gap-2">
                    <button className={cn(`px-3 py-1 rounded-full text-sm`, !selectedTag ? 'bg-primary text-white' : 'bg-slate-700 hover:bg-slate-600')} onClick={() => setSelectedTag(null)}>All</button>
                    {allTags.map((t) => (
                    <button key={t} className={cn(`px-3 py-1 rounded-full text-sm`, selectedTag === t ? 'bg-primary text-white' : 'bg-slate-700 hover:bg-slate-600')} onClick={() => setSelectedTag(t)}>{t}</button>
                    ))}
                </div>
                </CardContent>
            </Card>
            <Card className="bg-slate-800/50 border-slate-700/50">
                <CardContent className="p-4">
                <h4 className="font-semibold mb-3 text-white">Newsletter</h4>
                <div className="flex gap-2">
                    <Input placeholder="Your email" className="bg-slate-700 border-slate-600" />
                    <Button>Join</Button>
                </div>
                <p className="text-xs text-slate-500 mt-2">Get weekly updates about sermons and events.</p>
                </CardContent>
            </Card>
            </aside>
        </div>

        <Dialog open={!!activePost} onOpenChange={() => setActivePost(null)}>
            <DialogContent className="max-w-3xl bg-slate-900 border-slate-700 text-white">
            <DialogHeader>
                <DialogTitle className="text-2xl font-bold">{activePost?.title}</DialogTitle>
                <DialogDescription>
                    {activePost ? `${activePost.authorName} • ${format(activePost.publishedAt.toDate(), 'PPP')}` : ''}
                </DialogDescription>
            </DialogHeader>
            <div className="prose prose-invert max-w-none py-4">
                <p>{activePost?.content}</p>
            </div>
            </DialogContent>
        </Dialog>
        </div>
    </div>
  );
}
