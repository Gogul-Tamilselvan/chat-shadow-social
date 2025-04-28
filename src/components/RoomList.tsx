
import { useState } from "react";
import { useChat } from "@/contexts/ChatContext";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Check, MoreVertical, Trash2 } from "lucide-react";

export function RoomList() {
  const { rooms, currentRoom, setCurrentRoom, setRoomAsDefault, deleteRoom } = useChat();
  const { toast } = useToast();
  const { isAdmin } = useAuth();
  const [isLoading, setIsLoading] = useState<string | null>(null);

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
  
  const handleSetDefault = async (roomId: string) => {
    setIsLoading(roomId);
    try {
      await setRoomAsDefault(roomId);
      toast({
        title: "Default room updated",
        description: "This room is now the default room"
      });
    } catch (error) {
      console.error("Error setting default room:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to set default room"
      });
    } finally {
      setIsLoading(null);
    }
  };
  
  const handleDeleteRoom = async (roomId: string) => {
    setIsLoading(roomId);
    try {
      await deleteRoom(roomId);
      toast({
        title: "Room deleted",
        description: "The room has been deleted"
      });
    } catch (error: any) {
      console.error("Error deleting room:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to delete room"
      });
    } finally {
      setIsLoading(null);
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
            <div key={room.id} className="flex items-center">
              <Button
                variant="ghost"
                size="sm"
                className={cn(
                  "flex-1 justify-start font-normal", 
                  currentRoom?.id === room.id
                    ? "bg-accent text-accent-foreground"
                    : "hover:bg-muted"
                )}
                onClick={() => handleRoomChange(room.id)}
                disabled={isLoading === room.id}
              >
                # {room.name}
                {room.isDefault && (
                  <span className="ml-2 text-xs bg-secondary rounded px-1">Default</span>
                )}
              </Button>
              
              {isAdmin && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8"
                      disabled={isLoading === room.id}
                    >
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem 
                      onClick={() => handleSetDefault(room.id)}
                      disabled={room.isDefault}
                    >
                      <Check className="mr-2 h-4 w-4" />
                      Set as Default
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem 
                      onClick={() => handleDeleteRoom(room.id)}
                      disabled={room.isDefault}
                      className="text-destructive focus:text-destructive"
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete Room
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
