
import ChatDetailClient from './chat-detail-client';

// This page is now fully dynamic, so generateStaticParams is not needed.

interface ChatPageProps {
  params: {
    chatId: string;
  };
}

export default function ChatDetailPage({ params }: ChatPageProps) {
  // ChatDetailClient will use useParams() to get the chatId on the client.
  return <ChatDetailClient />;
}
