
'use client';

import { Button } from '@/components/ui/button';
import { useAdmin } from '@/contexts/admin-context';
import { PlusCircle } from 'lucide-react';
import { BlogPostsList } from '@/components/admin/blog/blog-posts-list';

export default function AdminBlogPage() {
    const { setCreatePostSheetOpen } = useAdmin();

    return (
        <div className="space-y-8">
             <div className="flex items-center justify-between">
                <div>
                <h1 className="text-3xl font-bold text-foreground">
                    Manage Blog
                </h1>
                <p className="text-muted-foreground mt-2">
                    Create, edit, and publish posts for the public website.
                </p>
                </div>
                <Button onClick={() => setCreatePostSheetOpen(true)} className="transition-transform hover:scale-105">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    New Post
                </Button>
            </div>
            <BlogPostsList />
        </div>
    )
}
