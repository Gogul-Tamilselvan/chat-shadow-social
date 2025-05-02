
import { useState, useEffect } from "react";
import { User } from "@/types/user";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MessageSquare, UserPlus, Wifi, WifiOff } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { toast } from "@/components/ui/sonner";
import { useChat } from "@/contexts/ChatContext";

interface UserListItemProps {
  user: User;
  isFriend: boolean;
  isPending: boolean;
  isSelected: boolean;
  onSelect: (user: User) => void;
  onSendFriendRequest: (userId: string) => Promise<void>;
  loading: boolean;
}

export function UserListItem({
  user,
  isFriend,
  isPending,
  isSelected,
  onSelect,
  onSendFriendRequest,
  loading
}: UserListItemProps) {
  const [isActionOpen, setIsActionOpen] = useState(false);
  const { setCurrentRoom, setSelectedUser } = useChat();

  const handleClick = () => {
    if (isFriend) {
      // Start private chat directly when clicking on a friend
      handleSelectUser();
    } else {
      // Simply toggle the action menu for non-friends
      setIsActionOpen((prev) => !prev);
    }
  };

  const handleFriendRequest = async () => {
    if (!isFriend && !isPending && !loading) {
      try {
        await onSendFriendRequest(user.id);
        toast.success("Friend request sent", {
          description: "They'll need to accept your request before you can chat",
          duration: 3000
        });
        setIsActionOpen(false);
      } catch (error) {
        console.error("Failed to send friend request:", error);
        toast.error("Failed to send friend request", {
          duration: 3000
        });
      }
    }
  };

  const handleSelectUser = () => {
    if (isFriend) {
      // Clear current room when starting private chat
      setCurrentRoom(null);
      setSelectedUser(user);
      onSelect(user);
      setIsActionOpen(false);
      console.log("Starting private chat with:", user.displayName);
    } else {
      toast.error("Cannot start chat", {
        description: "You need to be friends with this user first",
        duration: 3000
      });
    }
  };

  return (
    <div className="flex items-center space-x-1">
      <Button
        variant="ghost"
        size="sm"
        className={cn(
          "flex-1 justify-start font-normal gap-2",
          isSelected
            ? "bg-accent text-accent-foreground"
            : "hover:bg-muted",
          !isFriend && "opacity-70"
        )}
        onClick={handleClick}
      >
        <Avatar className="h-6 w-6">
          <AvatarImage src={user.photoURL || ""} />
          <AvatarFallback className="text-xs">
            {user.displayName?.charAt(0) || "?"}
          </AvatarFallback>
        </Avatar>
        <span className="truncate">{user.displayName}</span>

        {user.online ? (
          <Wifi className="ml-auto h-4 w-4 text-green-500" />
        ) : (
          <WifiOff className="ml-auto h-4 w-4 text-gray-400" />
        )}
      </Button>

      {isFriend && (
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={handleSelectUser}
          title="Message"
        >
          <MessageSquare className="h-4 w-4" />
        </Button>
      )}

      {!isFriend && !isPending && (
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          disabled={loading}
          onClick={handleFriendRequest}
          title="Send friend request"
        >
          <UserPlus className="h-4 w-4" />
        </Button>
      )}

      {isPending && (
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 opacity-50"
          disabled
          title="Friend request pending"
        >
          <UserPlus className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
