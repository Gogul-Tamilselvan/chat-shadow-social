
import { useAuth } from "@/contexts/AuthContext";
import { Message } from "@/contexts/ChatContext";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { format } from "date-fns";

interface ChatMessageProps {
  message: Message;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const { currentUser } = useAuth();
  const isOwnMessage = currentUser && message.senderId === currentUser.id;

  return (
    <div
      className={cn(
        "flex gap-3 mb-4 message-appear",
        isOwnMessage ? "flex-row-reverse" : "flex-row"
      )}
    >
      <Avatar className="w-8 h-8">
        <AvatarImage src={message.senderPhotoURL || ""} />
        <AvatarFallback className="bg-secondary text-xs">
          {message.senderName?.charAt(0) || "?"}
        </AvatarFallback>
      </Avatar>
      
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
