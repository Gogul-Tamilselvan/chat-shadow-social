
import { useState, useEffect, useRef } from "react";
import { Message } from "@/contexts/ChatContext";
import { ChatMessage } from "@/components/ChatMessage";
import { useAuth } from "@/contexts/AuthContext";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Spinner } from "@/components/ui/spinner";
import { useChat } from "@/contexts/ChatContext";
import { toast } from "@/components/ui/sonner";

interface ChatMessageListProps {
  messages: Message[];
  loadingMessages: boolean;
}

export function ChatMessageList({ messages, loadingMessages }: ChatMessageListProps) {
  const { currentUser } = useAuth();
  const { setSelectedUser, users, setCurrentRoom, currentRoom, selectedUser } = useChat();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  
  useEffect(() => {
    scrollToBottom();
  }, [messages]);
  
  const handleStartPrivateChat = (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (user) {
      // Clear current room and set selected user
      setCurrentRoom(null);
      setSelectedUser(user);
      toast.success(`Started chat with ${user.displayName || 'User'}`, {
        duration: 3000
      });
      console.log("Private chat initiated with user:", user);
    } else {
      toast.error("User not found", {
        duration: 3000
      });
      console.error("Could not find user with ID:", userId);
    }
  };
  
  // Debug purpose
  useEffect(() => {
    if (selectedUser) {
      console.log("Current chat mode: Private chat with", selectedUser.displayName);
    } else if (currentRoom) {
      console.log("Current chat mode: Room", currentRoom.name);
    } else {
      console.log("Current chat mode: None");
    }
  }, [selectedUser, currentRoom]);
  
  if (loadingMessages) {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="text-center">
          <Spinner size="lg" className="mx-auto mb-4" />
          <p className="text-muted-foreground">Loading messages...</p>
        </div>
      </div>
    );
  }
  
  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <p className="text-muted-foreground text-center">
          No messages yet. Start the conversation!
        </p>
      </div>
    );
  }
  
  return (
    <ScrollArea className="flex-1 p-4">
      <div className="space-y-4">
        {messages.map((message) => (
          <ChatMessage 
            key={message.id} 
            message={message} 
            isMine={currentUser?.id === message.senderId}
            onStartPrivateChat={handleStartPrivateChat}
          />
        ))}
        <div ref={messagesEndRef} />
      </div>
    </ScrollArea>
  );
}
