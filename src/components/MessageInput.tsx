
import { useState } from "react";
import { useChat } from "@/contexts/ChatContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SendIcon, Smile } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import EmojiPicker, { Theme, EmojiClickData } from "emoji-picker-react";
import { useTheme } from "next-themes";

export interface MessageInputProps {
  roomId?: string;
  receiverId?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit?: () => void;
  disabled?: boolean;
}

export function MessageInput({ 
  roomId, 
  receiverId, 
  value, 
  onChange, 
  onSubmit,
  disabled 
}: MessageInputProps) {
  const [localMessage, setLocalMessage] = useState("");
  const { sendMessage } = useChat();
  const [sending, setSending] = useState(false);
  const { theme } = useTheme();
  
  const message = value !== undefined ? value : localMessage;
  
  const handleSetMessage = (newMessage: string) => {
    if (onChange) {
      // Create a synthetic event to pass to onChange
      const event = {
        target: { value: newMessage },
      } as React.ChangeEvent<HTMLInputElement>;
      onChange(event);
    } else {
      setLocalMessage(newMessage);
    }
  };

  const handleEmojiClick = (emojiData: EmojiClickData) => {
    handleSetMessage(message + emojiData.emoji);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!message.trim()) return;
    
    // If onSubmit is provided, use it instead of internal logic
    if (onSubmit) {
      onSubmit();
      return;
    }
    
    setSending(true);
    try {
      await sendMessage(message, roomId, receiverId);
      // Only clear local state if not using external state
      if (value === undefined) {
        setLocalMessage("");
      }
    } catch (error) {
      console.error("Error sending message:", error);
    } finally {
      setSending(false);
    }
  };

  return (
    <form 
      onSubmit={handleSendMessage}
      className="flex items-center space-x-2 border-t p-4 bg-card"
    >
      <Popover>
        <PopoverTrigger asChild>
          <Button 
            type="button" 
            size="icon" 
            variant="ghost"
            className="text-muted-foreground hover:text-primary"
          >
            <Smile className="h-5 w-5" />
          </Button>
        </PopoverTrigger>
        <PopoverContent 
          side="top" 
          align="start" 
          className="p-0 border-none mb-1"
        >
          <EmojiPicker 
            onEmojiClick={handleEmojiClick} 
            theme={theme === 'dark' ? Theme.DARK : Theme.LIGHT}
            width={320}
            height={400}
          />
        </PopoverContent>
      </Popover>
      
      <Input
        className="flex-grow bg-muted"
        placeholder="Type a message..."
        value={message}
        onChange={onChange || ((e) => setLocalMessage(e.target.value))}
        disabled={disabled || sending}
      />
      
      <Button 
        size="icon" 
        type="submit"
        disabled={disabled || sending || !message.trim()}
      >
        <SendIcon className="h-4 w-4" />
      </Button>
    </form>
  );
}
