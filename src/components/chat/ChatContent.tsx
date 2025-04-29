
import { Room } from "@/contexts/ChatContext";
import { User } from "@/types/user";
import { Message } from "@/contexts/ChatContext";
import { ChatRoomHeader } from "./ChatRoomHeader";
import { ChatMessageList } from "./ChatMessageList";
import { MessageInput } from "@/components/MessageInput";
import { ChatWelcome } from "./ChatWelcome";

interface ChatContentProps {
  currentRoom: Room | null;
  selectedUser: User | null;
  messages: Message[];
  loadingMessages: boolean;
}

export function ChatContent({ 
  currentRoom, 
  selectedUser, 
  messages,
  loadingMessages
}: ChatContentProps) {
  // If there's no room or user selected, show welcome screen
  if (!currentRoom && !selectedUser) {
    return <ChatWelcome />;
  }

  return (
    <>
      <ChatRoomHeader 
        currentRoom={currentRoom} 
        selectedUser={selectedUser}
      />
      
      <ChatMessageList 
        messages={messages} 
        loadingMessages={loadingMessages}
      />
      
      <MessageInput 
        roomId={currentRoom?.id} 
        receiverId={selectedUser?.id}
      />
    </>
  );
}
