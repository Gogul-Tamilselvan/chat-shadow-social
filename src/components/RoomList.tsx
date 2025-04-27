
import { useChat } from "@/contexts/ChatContext";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

export function RoomList() {
  const { rooms, currentRoom, setCurrentRoom } = useChat();
  const { toast } = useToast();
  const { isAdmin } = useAuth();

  const handleRoomChange = (roomId: string) => {
    const selectedRoom = rooms.find(room => room.id === roomId);
    if (selectedRoom) {
      setCurrentRoom(selectedRoom);
      toast({
        title: `Joined ${selectedRoom.name}`,
        description: selectedRoom.description,
      });
    }
  };

  return (
    <div className="px-3 py-2">
      <div className="mb-2">
        <h3 className="text-xs font-semibold text-muted-foreground mb-2">
          Rooms {isAdmin && "(Admin Mode)"}
        </h3>
        <div className="space-y-1">
          {rooms.map((room) => (
            <Button
              key={room.id}
              variant="ghost"
              size="sm"
              className={cn(
                "w-full justify-start font-normal", 
                currentRoom?.id === room.id
                  ? "bg-accent text-accent-foreground"
                  : "hover:bg-muted"
              )}
              onClick={() => handleRoomChange(room.id)}
            >
              # {room.name}
              {room.isDefault && (
                <span className="ml-2 text-xs bg-secondary rounded px-1">Default</span>
              )}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
