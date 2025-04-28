
import { useState } from "react";
import { useChat } from "@/contexts/ChatContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SendIcon } from "lucide-react";

export interface MessageInputProps {
  roomId?: string;
  receiverId?: string;
  value?: string; // Add missing props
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
  // Only use local state if value and onChange are not provided
  const [localMessage, setLocalMessage] = useState("");
  const { sendMessage } = useChat();
  const [sending, setSending] = useState(false);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Use the external or local state
    const messageToSend = value !== undefined ? value : localMessage;
    
    if (!messageToSend.trim()) return;
    
    // If onSubmit is provided, use it instead of internal logic
    if (onSubmit) {
      onSubmit();
      return;
    }
    
    setSending(true);
    try {
      await sendMessage(messageToSend, roomId, receiverId);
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
      <Input
        className="flex-grow bg-muted"
        placeholder="Type a message..."
        value={value !== undefined ? value : localMessage}
        onChange={onChange || ((e) => setLocalMessage(e.target.value))}
        disabled={disabled || sending}
      />
      <Button 
        size="icon" 
        type="submit"
        disabled={disabled || sending || !(value !== undefined ? value.trim() : localMessage.trim())}
      >
        <SendIcon className="h-4 w-4" />
      </Button>
    </form>
  );
}
