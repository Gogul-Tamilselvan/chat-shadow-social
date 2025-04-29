
import { useState } from "react";
import { User } from "@/types/user";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MessageSquare, UserPlus, Wifi, WifiOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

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
  const { toast } = useToast();

  const handleSelectUser = () => {
    if (isFriend) {
      onSelect(user);
    } else {
      toast({
        title: "Cannot start chat",
        description: "You need to be friends with this user first",
        variant: "destructive"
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
        onClick={handleSelectUser}
        disabled={!isFriend}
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

      {!isFriend && !isPending && (
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          disabled={loading}
          onClick={() => onSendFriendRequest(user.id)}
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

      {isFriend && (
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => onSelect(user)}
          title="Message"
        >
          <MessageSquare className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
