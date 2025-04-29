
import { WifiOff, Wifi } from "lucide-react";
import { Room } from "@/contexts/ChatContext";
import { User } from "@/types/user";

interface ChatRoomHeaderProps {
  currentRoom: Room | null;
  selectedUser: User | null;
}

export function ChatRoomHeader({ currentRoom, selectedUser }: ChatRoomHeaderProps) {
  if (!currentRoom && !selectedUser) return null;

  return (
    <div className="border-b p-4">
      <h2 className="font-semibold flex items-center gap-2">
        {currentRoom ? (
          `#${currentRoom.name}`
        ) : (
          <>
            <span>Chat with {selectedUser?.displayName}</span>
            {selectedUser?.online ? (
              <Wifi className="h-4 w-4 text-green-500" />
            ) : (
              <WifiOff className="h-4 w-4 text-gray-400" />
            )}
          </>
        )}
      </h2>
    </div>
  );
}
