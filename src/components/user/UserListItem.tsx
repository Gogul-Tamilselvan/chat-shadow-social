
import { useState } from "react";
import { User } from "@/types/user";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MessageSquare, UserPlus, Wifi, WifiOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";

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

  const handleClick = () => {
    if (isFriend) {
      onSelect(user);
    } else {
      // Show the dropdown menu with friend request option
      // This is handled by the parent button onClick
    }
  };

  const handleFriendRequest = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!isFriend && !isPending && !loading) {
      try {
        await onSendFriendRequest(user.id);
      } catch (error) {
        console.error("Failed to send friend request:", error);
      }
    }
  };

  const handleSelectUser = (e: React.MouseEvent) => {
    e.stopPropagation();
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
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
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
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-48 bg-background">
          {isFriend ? (
            <DropdownMenuItem className="cursor-pointer" onClick={handleSelectUser}>
              <MessageSquare className="h-4 w-4 mr-2" />
              <span>Send Message</span>
            </DropdownMenuItem>
          ) : !isPending ? (
            <DropdownMenuItem className="cursor-pointer" onClick={handleFriendRequest} disabled={loading}>
              <UserPlus className="h-4 w-4 mr-2" />
              <span>Send Friend Request</span>
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem disabled>
              <UserPlus className="h-4 w-4 mr-2 opacity-50" />
              <span>Request Pending</span>
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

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
