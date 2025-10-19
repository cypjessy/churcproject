"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { format } from "date-fns";
import { Search, Tag, User, Calendar, Mail, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

// NOTE: This is a single-file premium blog page component meant as a starting point.
// Replace mock data and `fetchPosts()` with your real API / Firebase calls.

type Post = {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  author: { id: string; name: string; avatar?: string };
  tags: string[];
  coverUrl?: string;
  publishedAt: string; // ISO
  readTime?: string;
  views?: number;
};

const mockPosts: Post[] = Array.from({ length: 8 }).map((_, i) => ({
  id: `post-${i + 1}`,
  title: `Premium Blog Post Title ${i + 1}`,
  excerpt: `Short excerpt for premium blog post ${i + 1}. This helps users scan content quickly.`,
  content: `Full content for post ${i + 1}. Replace with your HTML/MD content.`,
  author: { id: "author-1", name: "Dr. Mark Keitany" },
  tags: i % 2 === 0 ? ["Faith", "Events"] : ["Devotional", "Youth"],
  coverUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200&auto=format&fit=crop&ixlib=rb-4.0.3&s=...",
  publishedAt: new Date(Date.now() - i * 86400000).toISOString(),
  readTime: `${4 + i} min read`,
  views: 120 + i * 10,
}));

export default function PremiumBlogPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [query, setQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState("latest");
  const [active, setActive] = useState<Post | null>(null);
  const [page, setPage] = useState(1);
  const perPage = 6;
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  // Replace this with real fetch from Firebase or your API
  const fetchPosts = async () => {
    // simulate network
    return new Promise<Post[]>((res) => setTimeout(() => res(mockPosts), 300));
  };

  useEffect(() => {
    let mounted = true;
    fetchPosts().then((data) => {
      if (mounted) setPosts(data);
    });
    return () => {(mounted = false)};
  }, []);

  const allTags = Array.from(new Set(posts.flatMap((p) => p.tags)));

  const filtered = posts
    .filter((p) => (selectedTag ? p.tags.includes(selectedTag) : true))
    .filter((p) => (query ? (p.title + p.excerpt + p.author.name).toLowerCase().includes(query.toLowerCase()) : true))
    .sort((a, b) => {
      if (sortBy === "latest") return +new Date(b.publishedAt) - +new Date(a.publishedAt);
      if (sortBy === "popular") return (b.views || 0) - (a.views || 0);
      return 0;
    });

  const paged = filtered.slice((page - 1) * perPage, page * perPage);
  const totalPages = Math.ceil(filtered.length / perPage) || 1;

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      {/* Hero */}
      <header className="flex items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold">Dr. Mark Keitany's Blog</h1>
          <p className="text-sm text-muted-foreground">Sermons, reflections, events and church news.</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 bg-surface rounded-md px-2 py-1">
            <Search className="w-4 h-4 opacity-60" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search posts, authors or tags" />
          </div>

          {hasMounted && (
            <Select onValueChange={(val) => setSortBy(val)}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Sort" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="latest">Latest</SelectItem>
                <SelectItem value="popular">Most Popular</SelectItem>
              </SelectContent>
            </Select>
          )}

          <Button onClick={() => alert("Subscribe flow — integrate your newsletter provider") }>
            <Mail className="mr-2 h-4 w-4" /> Subscribe
          </Button>
        </div>
      </header>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Posts column */}
        <main className="lg:col-span-3 space-y-6">
          {/* Featured post */}
          {posts[0] && (
            <Card className="overflow-hidden">
              <div className="relative h-56 md:h-72">
                <Image src={posts[0].coverUrl || "/cover.jpg"} alt={posts[0].title} fill style={{ objectFit: "cover" }} />
              </div>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">{posts[0].title}</h2>
                    <p className="text-sm text-muted-foreground">{posts[0].excerpt}</p>
                  </div>
                  <div className="text-sm text-muted-foreground flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    {format(new Date(posts[0].publishedAt), "PPP")}
                    <span className="mx-2">•</span>
                    {posts[0].readTime}
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={posts[0].author.avatar || "/avatar.png"} alt={posts[0].author.name} />
                      <AvatarFallback>{posts[0].author.name.split(" ")[0][0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="text-sm font-medium">{posts[0].author.name}</div>
                      <div className="text-xs text-muted-foreground">{format(new Date(posts[0].publishedAt), "PPP")}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-sm text-muted-foreground">{posts[0].views} views</div>
                    <Button variant="ghost" onClick={() => setActive(posts[0])}>
                      Read
                    </Button>
                  </div>
                </div>
              </CardFooter>
            </Card>
          )}

          {/* Post list */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {paged.map((p) => (
              <Card key={p.id} className="overflow-hidden flex flex-col group">
                <div className="relative h-48">
                  <Image src={p.coverUrl || "/cover.jpg"} alt={p.title} fill style={{ objectFit: "cover" }} className="transition-transform duration-300 group-hover:scale-105" />
                </div>
                <CardContent className="flex-grow">
                  <div className="flex flex-col h-full">
                    <div className="flex-grow">
                      <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1"><Tag className="w-3 h-3" /> {p.tags.join(", ")}</span>
                      </div>
                      <h3 className="text-lg font-semibold mt-2">{p.title}</h3>
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{p.excerpt}</p>
                    </div>
                    <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                       <div className="flex items-center gap-2">
                         <User className="w-3 h-3" /> {p.author.name}
                       </div>
                       <span>{format(new Date(p.publishedAt), "MMM d, yyyy")}</span>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="bg-muted/50 p-2">
                    <Button variant="ghost" className="w-full justify-center" onClick={() => setActive(p)}>
                      Read More
                    </Button>
                </CardFooter>
              </Card>
            ))}
          </div>

            {/* Pagination */}
            <div className="flex items-center justify-between">
              <div className="text-sm text-muted-foreground">Page {page} of {totalPages}</div>
              <div className="flex items-center gap-2">
                <Button variant="outline" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>Prev</Button>
                <Button variant="outline" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}>Next</Button>
              </div>
            </div>
        </main>

        {/* Sidebar */}
        <aside className="lg:sticky lg:top-24 space-y-6 self-start">
          <Card>
            <CardContent>
              <h4 className="font-semibold mb-2">Categories</h4>
              <div className="flex flex-wrap gap-2">
                <button className={cn(`px-3 py-1 rounded-full text-sm`, !selectedTag ? 'bg-primary text-white' : 'bg-muted hover:bg-muted/80')} onClick={() => setSelectedTag(null)}>All</button>
                {allTags.map((t) => (
                  <button key={t} className={cn(`px-3 py-1 rounded-full text-sm`, selectedTag === t ? 'bg-primary text-white' : 'bg-muted hover:bg-muted/80')} onClick={() => setSelectedTag(t)}>{t}</button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <h4 className="font-semibold mb-2">About the Author</h4>
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarImage src="/avatar.png" alt="Dr. Mark" />
                  <AvatarFallback>DM</AvatarFallback>
                </Avatar>
                <div>
                  <div className="font-medium">Dr. Mark Keitany</div>
                  <div className="text-xs text-muted-foreground">Orthopedic & Trauma Medicine</div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mt-3">Short bio about the author. Link to profile, contact and social icons.</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <h4 className="font-semibold mb-2">Newsletter</h4>
              <div className="flex gap-2">
                <Input placeholder="Your email" />
                <Button>Join</Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2">Get weekly updates about sermons and events.</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <h4 className="font-semibold mb-2">Recent Posts</h4>
              <div className="space-y-2">
                {posts.slice(0, 4).map((p) => (
                  <div key={p.id} className="text-sm">
                    <button className="hover:underline" onClick={() => setActive(p)}>{p.title}</button>
                    <div className="text-xs text-muted-foreground">{format(new Date(p.publishedAt), 'MMM d')}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>

      {/* Read Dialog */}
      <Dialog open={!!active} onOpenChange={() => setActive(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{active?.title}</DialogTitle>
            <DialogDescription>{active ? `${active.author.name} • ${format(new Date(active.publishedAt), 'PPP')} • ${active.readTime}` : ''}</DialogDescription>
          </DialogHeader>

          <div className="prose max-w-none py-4">
            <p>{active?.content}</p>
          </div>

          <div className="flex items-center justify-between pt-3">
            <div className="flex items-center gap-3">
              <Avatar>
                <AvatarImage src={active?.author.avatar || '/avatar.png'} alt={active?.author.name || ''} />
                <AvatarFallback>{active?.author.name?.split(' ')[0][0]}</AvatarFallback>
              </Avatar>
              <div>
                <div className="font-medium">{active?.author.name}</div>
                <div className="text-xs text-muted-foreground">Author bio goes here.</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost">Comment</Button>
              <Button onClick={() => setActive(null)}>Close</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
