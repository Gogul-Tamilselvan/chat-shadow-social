
import { useAuth } from "@/contexts/AuthContext";
import { Message } from "@/contexts/ChatContext";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { format } from "date-fns";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger
} from "@/components/ui/context-menu";
import { MessageSquare, UserPlus, Check } from "lucide-react";
import { useState, useEffect } from "react";
import { checkAreFriends, sendFriendRequest } from "@/lib/friendRequests";
import { toast } from "@/components/ui/sonner";

export interface ChatMessageProps {
  message: Message;
  isMine?: boolean;
  onStartPrivateChat?: (userId: string) => void;
}

export function ChatMessage({ message, isMine, onStartPrivateChat }: ChatMessageProps) {
  const { currentUser } = useAuth();
  const [isFriend, setIsFriend] = useState(false);
  const [isPendingRequest, setIsPendingRequest] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Use provided isMine prop or calculate it if not provided
  const isOwnMessage = isMine !== undefined ? isMine : (currentUser && message.senderId === currentUser.id);
  
  // Check friendship status on component mount
  useEffect(() => {
    const checkFriendStatus = async () => {
      if (!currentUser || message.senderId === currentUser.id) return;
      
      try {
        const areFriends = await checkAreFriends(currentUser.id, message.senderId);
        setIsFriend(areFriends);
      } catch (error) {
        console.error("Error checking friend status:", error);
      }
    };
    
    checkFriendStatus();
  }, [currentUser, message.senderId]);
  
  // Handle send friend request
  const handleSendFriendRequest = async () => {
    if (!currentUser || !message.senderId || isOwnMessage) return;
    
    setLoading(true);
    try {
      await sendFriendRequest(currentUser.id, message.senderId);
      setIsPendingRequest(true);
      
      toast.success("Friend request sent", {
        description: "They'll need to accept your request before you can chat"
      });
    } catch (error: any) {
      toast.error("Error", {
        description: error.message || "Failed to send friend request"
      });
    } finally {
      setLoading(false);
    }
  };
  
  // Handle starting a private chat
  const handleStartPrivateChat = () => {
    if (onStartPrivateChat && message.senderId && message.senderId !== currentUser?.id) {
      console.log("Starting private chat from message with:", message.senderId);
      onStartPrivateChat(message.senderId);
    }
  };

  return (
    <div
      className={cn(
        "flex gap-3 mb-4 message-appear",
        isOwnMessage ? "flex-row-reverse" : "flex-row"
      )}
    >
      {!isOwnMessage ? (
        <ContextMenu>
          <ContextMenuTrigger asChild>
            <Avatar className="w-8 h-8 cursor-pointer">
              <AvatarImage src={message.senderPhotoURL || ""} />
              <AvatarFallback className="bg-secondary text-xs">
                {message.senderName?.charAt(0) || "?"}
              </AvatarFallback>
            </Avatar>
          </ContextMenuTrigger>
          
          <ContextMenuContent className="w-48">
            {isFriend ? (
              <ContextMenuItem onClick={handleStartPrivateChat}>
                <MessageSquare className="mr-2 h-4 w-4" />
                <span>Private Chat</span>
              </ContextMenuItem>
            ) : isPendingRequest ? (
              <ContextMenuItem disabled>
                <Check className="mr-2 h-4 w-4 opacity-50" />
                <span>Request Sent</span>
              </ContextMenuItem>
            ) : (
              <ContextMenuItem onClick={handleSendFriendRequest} disabled={loading}>
                <UserPlus className="mr-2 h-4 w-4" />
                <span>Send Friend Request</span>
              </ContextMenuItem>
            )}
          </ContextMenuContent>
        </ContextMenu>
      ) : (
        <Avatar className="w-8 h-8">
          <AvatarImage src={message.senderPhotoURL || ""} />
          <AvatarFallback className="bg-secondary text-xs">
            {message.senderName?.charAt(0) || "?"}
          </AvatarFallback>
        </Avatar>
      )}
      
      <div className={cn("flex flex-col max-w-[80%]", isOwnMessage ? "items-end" : "items-start")}>
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
          <span className="font-medium">{message.senderName}</span>
          <span>{format(new Date(message.timestamp), "p")}</span>
        </div>
        
        <div
          className={cn(
            "rounded-lg py-2 px-3",
            isOwnMessage 
              ? "bg-accent text-accent-foreground rounded-tr-none"
              : "bg-muted text-muted-foreground rounded-tl-none"
          )}
        >
          {message.text}
        </div>
      </div>
    </div>
  );
}
