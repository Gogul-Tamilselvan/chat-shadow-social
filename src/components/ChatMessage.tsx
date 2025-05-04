
import { Message } from "@/contexts/ChatContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/components/ui/sonner";
import { MoreHorizontal, MessageSquare } from "lucide-react";

interface ChatMessageProps {
  message: Message;
  isMine: boolean;
  onStartPrivateChat?: (userId: string) => void;
}

export const ChatMessage = ({ message, isMine, onStartPrivateChat }: ChatMessageProps) => {
  const { currentUser } = useAuth();
  const formattedTime = new Date(message.timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  const handleContextMenuItemClick = (action: string) => {
    if (action === "copy") {
      navigator.clipboard.writeText(message.text);
      toast.success("Message copied to clipboard");
    } else if (action === "private" && onStartPrivateChat && message.senderId !== currentUser?.id) {
      onStartPrivateChat(message.senderId);
    }
  };

  const renderMessageContent = () => {
    if (message.isGif) {
      return (
        <div className="mt-2 overflow-hidden rounded-lg">
          <img 
            src={message.text} 
            alt="GIF" 
            className="max-w-full max-h-60 object-contain rounded-lg"
            loading="lazy"
          />
        </div>
      );
    }
    
    return <p className="mt-1">{message.text}</p>;
  };
  
  return (
    <div
      className={cn(
        "flex gap-3 items-start",
        isMine && "flex-row-reverse"
      )}
    >
      <Avatar className="w-8 h-8">
        {message.senderPhotoURL && (
          <AvatarImage src={message.senderPhotoURL} />
        )}
        <AvatarFallback>
          {message.senderName?.charAt(0) || "?"}
        </AvatarFallback>
      </Avatar>

      <div className={cn("flex flex-col", isMine && "items-end")}>
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">{message.senderName}</span>
          <span className="text-xs text-muted-foreground">{formattedTime}</span>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 rounded-full"
              >
                <MoreHorizontal className="h-3 w-3" />
                <span className="sr-only">More options</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleContextMenuItemClick("copy")}>
                Copy text
              </DropdownMenuItem>
              {!isMine && onStartPrivateChat && (
                <DropdownMenuItem onClick={() => handleContextMenuItemClick("private")}>
                  <MessageSquare className="h-3 w-3 mr-2" />
                  Message {message.senderName}
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        
        <Card
          className={cn(
            "px-3 py-2 max-w-xs md:max-w-md",
            isMine
              ? "bg-primary text-primary-foreground"
              : "bg-muted"
          )}
        >
          {renderMessageContent()}
        </Card>
      </div>
    </div>
  );
};
