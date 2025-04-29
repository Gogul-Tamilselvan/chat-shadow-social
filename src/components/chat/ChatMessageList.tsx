
import { Message } from "@/contexts/ChatContext";
import { ChatMessage } from "@/components/ChatMessage";

interface ChatMessageListProps {
  messages: Message[];
  loadingMessages: boolean;
}

export function ChatMessageList({ messages, loadingMessages }: ChatMessageListProps) {
  return (
    <div className="flex-1 overflow-auto p-4 space-y-4">
      {loadingMessages ? (
        <div className="flex items-center justify-center h-full">
          <p className="text-sm text-muted-foreground">Loading messages...</p>
        </div>
      ) : messages.length === 0 ? (
        <div className="flex items-center justify-center h-full">
          <p className="text-sm text-muted-foreground">No messages yet</p>
        </div>
      ) : (
        messages.map((message) => (
          <ChatMessage 
            key={message.id} 
            message={message} 
          />
        ))
      )}
    </div>
  );
}
