
import { Room } from "@/contexts/ChatContext";
import { User } from "@/types/user";
import { Message } from "@/contexts/ChatContext";
import { ChatRoomHeader } from "./ChatRoomHeader";
import { ChatMessageList } from "./ChatMessageList";
import { MessageInput } from "@/components/MessageInput";
import { ChatWelcome } from "./ChatWelcome";
import { useEffect } from "react";
import { deleteOldMessages } from "@/lib/messageUtils";
import { toast } from "@/components/ui/sonner";
import { useChat } from "@/contexts/ChatContext";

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
  const { privateChats } = useChat();
  
  // Auto-delete messages older than 1 hour
  useEffect(() => {
    const autoDeleteMessages = async () => {
      try {
        await deleteOldMessages(1); // Delete messages older than 1 hour
        console.log("Auto-deleted messages older than 1 hour");
      } catch (error) {
        console.error("Failed to auto-delete messages:", error);
        toast.error("Failed to clean up old messages", {
          duration: 3000
        });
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

  // Determine which messages to display (room messages or private messages)
  let displayMessages = messages;
  
  // For private chat, get messages from privateChats
  if (selectedUser && privateChats[selectedUser.id]) {
    console.log(`Displaying ${privateChats[selectedUser.id].length} private messages with ${selectedUser.displayName}`);
    displayMessages = privateChats[selectedUser.id];
  } else if (selectedUser) {
    console.log(`No messages found for user ${selectedUser.id}`);
    displayMessages = []; // Ensure empty array if no messages exist yet
  }

  return (
    <>
      <ChatRoomHeader 
        currentRoom={currentRoom} 
        selectedUser={selectedUser}
      />
      
      <ChatMessageList 
        messages={displayMessages} 
        loadingMessages={loadingMessages}
      />
      
      <MessageInput 
        roomId={currentRoom?.id} 
        receiverId={selectedUser?.id}
      />
    </>
  );
}
