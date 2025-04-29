
import { useState } from "react";
import { useChat } from "@/contexts/ChatContext";
import { useAuth } from "@/contexts/AuthContext";
import { ScrollArea } from "@/components/ui/scroll-area";
import { UserListItem } from "./user/UserListItem";
import { UserSearch } from "./user/UserSearch";
import { useFriendships } from "@/hooks/useFriendships";
import { UserListHeader } from "./user/UserListHeader";
import { UserListEmpty } from "./user/UserListEmpty";

export function UserList() {
  const { users, selectedUser, setSelectedUser, setCurrentRoom } = useChat();
  const { currentUser } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  
  const { 
    friendsList, 
    pendingRequests, 
    loading, 
    handleSendFriendRequest 
  } = useFriendships(users);
  
  // Filter out current user and filter by search query if present
  const filteredUsers = users.filter(
    user => 
      currentUser && user.id !== currentUser.id && 
      (
        !searchQuery || 
        user.displayName?.toLowerCase().includes(searchQuery.toLowerCase())
      )
  );
  
  const handleSelectUser = (user: any) => {
    setSelectedUser(user);
    setCurrentRoom(null); // Clear selected room when selecting a user
  };

  return (
    <div className="px-3 py-2">
      <UserListHeader />
      
      <UserSearch 
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />
      
      <ScrollArea className="h-[calc(100vh-14rem)] pr-4">
        <div className="space-y-1">
          {filteredUsers.length > 0 ? (
            filteredUsers.map((user) => (
              <UserListItem
                key={user.id}
                user={user}
                isFriend={friendsList.includes(user.id)}
                isPending={pendingRequests.includes(user.id)}
                isSelected={selectedUser?.id === user.id}
                onSelect={handleSelectUser}
                onSendFriendRequest={handleSendFriendRequest}
                loading={loading}
              />
            ))
          ) : (
            <UserListEmpty query={searchQuery} />
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
