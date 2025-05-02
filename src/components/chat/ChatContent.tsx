
import { Room } from "@/contexts/ChatContext";
import { User } from "@/types/user";
import { Message } from "@/contexts/ChatContext";
import { ChatRoomHeader } from "./ChatRoomHeader";
import { ChatMessageList } from "./ChatMessageList";
import { MessageInput } from "@/components/MessageInput";
import { ChatWelcome } from "./ChatWelcome";
import { useEffect } from "react";
import { deleteOldMessages } from "@/lib/messageUtils";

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
  // Auto-delete messages older than 1 hour
  useEffect(() => {
    const autoDeleteMessages = async () => {
      try {
        await deleteOldMessages(1); // Delete messages older than 1 hour
      } catch (error) {
        console.error("Failed to auto-delete messages:", error);
      }
    };
    
    // Run once on component mount
    autoDeleteMessages();
    
    // Set up interval to check and delete old messages every 15 minutes
    const interval = setInterval(autoDeleteMessages, 15 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, []);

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
