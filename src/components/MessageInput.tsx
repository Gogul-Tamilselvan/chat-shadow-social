
import { useState } from "react";
import { useChat } from "@/contexts/ChatContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SendIcon } from "lucide-react";

interface MessageInputProps {
  roomId?: string;
  receiverId?: string;
}

export function MessageInput({ roomId, receiverId }: MessageInputProps) {
  const [message, setMessage] = useState("");
  const { sendMessage } = useChat();
  const [sending, setSending] = useState(false);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!message.trim()) return;
    
    setSending(true);
    try {
      await sendMessage(message, roomId, receiverId);
      setMessage("");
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
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        disabled={sending}
      />
      <Button 
        size="icon" 
        type="submit"
        disabled={sending || !message.trim()}
      >
        <SendIcon className="h-4 w-4" />
      </Button>
    </form>
  );
}
