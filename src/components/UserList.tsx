
import { useState } from "react";
import { useChat } from "@/contexts/ChatContext";
import { User } from "@/types/user";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

export function UserList() {
  const { users, selectedUser, setSelectedUser, setCurrentRoom } = useChat();
  const { currentUser } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  
  // Filter out current user and filter by search query if present
  const filteredUsers = users.filter(
    user => 
      currentUser && user.id !== currentUser.id && 
      (
        !searchQuery || 
        user.displayName?.toLowerCase().includes(searchQuery.toLowerCase())
      )
  );
  
  const handleSelectUser = (user: User) => {
    setSelectedUser(user);
    setCurrentRoom(null); // Clear selected room when selecting a user
  };

  return (
    <div className="px-3 py-2">
      <h3 className="text-xs font-semibold text-muted-foreground mb-2">
        Direct Messages
      </h3>
      
      <div className="relative mb-2">
        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search users..."
          className="pl-8 bg-muted text-sm"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>
      
      <ScrollArea className="h-[calc(100vh-14rem)] pr-4">
        <div className="space-y-1">
          {filteredUsers.length > 0 ? (
            filteredUsers.map((user) => (
              <Button
                key={user.id}
                variant="ghost"
                size="sm"
                className={cn(
                  "w-full justify-start font-normal gap-2", 
                  selectedUser?.id === user.id
                    ? "bg-accent text-accent-foreground"
                    : "hover:bg-muted"
                )}
                onClick={() => handleSelectUser(user)}
              >
                <Avatar className="h-6 w-6">
                  <AvatarImage src={user.photoURL || ""} />
                  <AvatarFallback className="text-xs">
                    {user.displayName?.charAt(0) || "?"}
                  </AvatarFallback>
                </Avatar>
                <span className="truncate">{user.displayName}</span>
                
                <span className={cn(
                  "ml-auto h-2 w-2 rounded-full",
                  user.online ? "bg-green-500" : "bg-muted-foreground"
                )} />
              </Button>
            ))
          ) : (
            <div className="text-center py-4 text-muted-foreground text-sm">
              No users found
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
