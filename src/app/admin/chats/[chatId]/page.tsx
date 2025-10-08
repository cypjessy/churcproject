
import ChatDetailClient from './chat-detail-client';

export async function generateStaticParams() {
  // Return an empty array for dynamic behavior, or add specific chat IDs
  return [
    { chatId: '1' },
    { chatId: '2' },
    { chatId: '3' },
  ];
  
  // Or return empty array for fully dynamic:
  // return [];
}

interface ChatPageProps {
  params: {
    chatId: string;
  };
}

export default function ChatDetailPage({ params }: ChatPageProps) {
  return <ChatDetailClient params={params} />;
}
