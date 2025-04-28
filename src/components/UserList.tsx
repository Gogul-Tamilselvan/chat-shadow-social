
import { useState, useEffect } from "react";
import { useChat } from "@/contexts/ChatContext";
import { User } from "@/types/user";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Search, UserPlus, MessageSquare, Wifi, WifiOff } from "lucide-react";
import { checkAreFriends, checkFriendRequestExists, sendFriendRequest } from "@/lib/friendRequests";
import { useToast } from "@/hooks/use-toast";
import { getFriendsList } from "@/lib/friendRequests";

export function UserList() {
  const { users, selectedUser, setSelectedUser, setCurrentRoom } = useChat();
  const { currentUser } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [friendsList, setFriendsList] = useState<string[]>([]);
  const [pendingRequests, setPendingRequests] = useState<string[]>([]);
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  
  useEffect(() => {
    if (!currentUser) return;
    
    // Load friends list and pending requests
    const loadFriendData = async () => {
      try {
        const friends = await getFriendsList(currentUser.id);
        setFriendsList(friends);
        
        // Get pending requests (sent by current user)
        const allUsers = users.map(user => user.id);
        const pendingReqs: string[] = [];
        
        for (const userId of allUsers) {
          if (userId !== currentUser.id) {
            const exists = await checkFriendRequestExists(currentUser.id, userId);
            if (exists) {
              pendingReqs.push(userId);
            }
          }
        }
        
        setPendingRequests(pendingReqs);
      } catch (error) {
        console.error("Error loading friend data", error);
      }
    };
    
    loadFriendData();
  }, [currentUser, users]);
  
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
    // Check if they are friends before allowing chat
    if (friendsList.includes(user.id)) {
      setSelectedUser(user);
      setCurrentRoom(null); // Clear selected room when selecting a user
    } else {
      toast({
        title: "Cannot start chat",
        description: "You need to be friends with this user first",
        variant: "destructive"
      });
    }
  };

  const handleSendFriendRequest = async (userId: string) => {
    if (!currentUser) return;
    
    setLoading(true);
    try {
      await sendFriendRequest(currentUser.id, userId);
      setPendingRequests([...pendingRequests, userId]);
      
      toast({
        title: "Friend request sent",
        description: "They'll need to accept your request before you can chat"
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to send friend request"
      });
    } finally {
      setLoading(false);
    }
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
            filteredUsers.map((user) => {
              const isFriend = friendsList.includes(user.id);
              const isPending = pendingRequests.includes(user.id);
              
              return (
                <div key={user.id} className="flex items-center space-x-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    className={cn(
                      "flex-1 justify-start font-normal gap-2", 
                      selectedUser?.id === user.id
                        ? "bg-accent text-accent-foreground"
                        : "hover:bg-muted",
                      !isFriend && "opacity-70"
                    )}
                    onClick={() => isFriend && handleSelectUser(user)}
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
                      onClick={() => handleSendFriendRequest(user.id)}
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
                      onClick={() => handleSelectUser(user)}
                      title="Message"
                    >
                      <MessageSquare className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              );
            })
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
