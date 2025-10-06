
'use client';

import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, Timestamp } from 'firebase/firestore';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { MessageSquare, Clock, ArrowRight, UserPlus, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Chat {
  id: string;
  startTime: Timestamp;
  firstMessage: string;
}

export default function AdminPage() {
  const firestore = useFirestore();
  
  const chatsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'chats'), orderBy('startTime', 'desc'));
  }, [firestore]);

  const { data: chats, isLoading, error } = useCollection<Chat>(chatsQuery);

  const formatDate = (timestamp: Timestamp) => {
    if (!timestamp) return 'No date';
    return new Date(timestamp.seconds * 1000).toLocaleString();
  };

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">Manage your website content and user interactions.</p>
      </div>
      <div className="grid md:grid-cols-3 gap-8">
        <Card>
            <CardHeader>
                <CardTitle>Manage Appointments</CardTitle>
                <CardDescription>View and confirm user appointment requests.</CardDescription>
            </CardHeader>
            <CardContent>
                <Button asChild>
                    <Link href="/admin/appointments">
                        Go to Appointments <UserPlus className="ml-2 h-4 w-4" />
                    </Link>
                </Button>
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle>Manage Events</CardTitle>
                <CardDescription>Add, edit, or remove church events.</CardDescription>
            </CardHeader>
            <CardContent>
                <Button asChild>
                    <Link href="/admin/events">
                        Go to Events <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                </Button>
            </CardContent>
        </Card>
         <Card>
            <CardHeader>
                <CardTitle>Manage Members</CardTitle>
                <CardDescription>View all registered church members.</CardDescription>
            </CardHeader>
            <CardContent>
                <Button asChild>
                    <Link href="/admin/members">
                        Go to Members <Users className="ml-2 h-4 w-4" />
                    </Link>
                </Button>
            </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Recent Chat Sessions</CardTitle>
          <CardDescription>Here are the latest chat conversations initiated by users.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading && (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
          )}
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error.message}</AlertDescription>
            </Alert>
          )}
          {chats && chats.length === 0 && !isLoading && (
            <div className="text-center py-10 border-2 border-dashed rounded-lg">
              <MessageSquare className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No chat sessions</h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Conversations will appear here once users start interacting with the chat assistant.</p>
            </div>
          )}
          {chats && chats.length > 0 && (
            <div className="space-y-4">
              {chats.map(chat => (
                <Link
                  href={`/admin/chats/${chat.id}`}
                  key={chat.id}
                  className="block p-4 bg-gray-50 dark:bg-gray-800 rounded-lg shadow hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <p className="font-semibold text-gray-800 dark:text-gray-200 truncate">"{chat.firstMessage}"</p>
                  <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mt-2">
                    <Clock className="h-4 w-4 mr-1.5" />
                    <span>{formatDate(chat.startTime)}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
