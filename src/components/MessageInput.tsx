
import { useState } from "react";
import { useChat } from "@/contexts/ChatContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SendIcon, Smile, Image } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import EmojiPicker, { Theme, EmojiClickData } from "emoji-picker-react";
import { useTheme } from "next-themes";
import { toast } from "@/components/ui/sonner";
import { GifPicker } from "@/components/GifPicker";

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
  const { sendMessage, selectedUser } = useChat();
  const [sending, setSending] = useState(false);
  const { theme } = useTheme();
  const [showGifPicker, setShowGifPicker] = useState(false);
  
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

  const handleGifSelect = async (gifUrl: string) => {
    setShowGifPicker(false);
    
    setSending(true);
    try {
      // Use selectedUser.id as fallback for receiverId
      const actualReceiverId = receiverId || selectedUser?.id;

      // Send the GIF URL as a message
      console.log(`Sending GIF: roomId=${roomId}, receiverId=${actualReceiverId}`);
      await sendMessage(gifUrl, roomId, actualReceiverId, true);
      
      // Show a success toast for private messages
      if (actualReceiverId) {
        toast.success("GIF sent", {
          duration: 2000,
        });
      }
    } catch (error) {
      console.error("Error sending GIF:", error);
      toast.error("Failed to send GIF", {
        duration: 3000,
      });
    } finally {
      setSending(false);
    }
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
      // Use selectedUser.id as fallback for receiverId
      const actualReceiverId = receiverId || selectedUser?.id;
      
      console.log(`Sending message: roomId=${roomId}, receiverId=${actualReceiverId}`);
      await sendMessage(message, roomId, actualReceiverId);
      
      // Only clear local state if not using external state
      if (value === undefined) {
        setLocalMessage("");
      }
      
      // Show a success toast for private messages
      if (actualReceiverId) {
        toast.success("Message sent", {
          duration: 2000,
        });
      }
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("Failed to send message", {
        duration: 3000,
      });
    } finally {
      setSending(false);
    }
  };

  // Create placeholder text based on context
  const placeholderText = receiverId || selectedUser
    ? "Type a private message..." 
    : "Type a message...";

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
      
      <Popover open={showGifPicker} onOpenChange={setShowGifPicker}>
        <PopoverTrigger asChild>
          <Button 
            type="button" 
            size="icon" 
            variant="ghost"
            className="text-muted-foreground hover:text-primary"
          >
            <Image className="h-5 w-5" />
          </Button>
        </PopoverTrigger>
        <PopoverContent 
          side="top" 
          align="start" 
          className="p-0 border-none mb-1 w-[320px]"
        >
          <GifPicker onGifSelect={handleGifSelect} />
        </PopoverContent>
      </Popover>
      
      <Input
        className="flex-grow bg-muted"
        placeholder={placeholderText}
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
