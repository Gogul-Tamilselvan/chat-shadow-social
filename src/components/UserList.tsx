import { useState } from "react";
import { useChat } from "@/contexts/ChatContext";
import { useAuth } from "@/contexts/AuthContext";
import { ScrollArea } from "@/components/ui/scroll-area";
import { UserListItem } from "./user/UserListItem";
import { UserSearch } from "./user/UserSearch";
import { useFriendships } from "@/hooks/useFriendships";
import { UserListHeader } from "./user/UserListHeader";
import { UserListEmpty } from "./user/UserListEmpty";
import { Spinner } from "@/components/ui/spinner"; // Create this component if needed

export function UserList() {
  const { 
    users, 
    selectedUser, 
    setSelectedUser, 
    setCurrentRoom, 
    loadingUsers, 
    usersError, 
    refreshUsers 
  } = useChat();
  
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

  // Render loading state
  if (loadingUsers) {
    return (
      <div className="px-3 py-2 flex flex-col items-center justify-center h-[calc(100vh-14rem)]">
        {/* Replace with your spinner component or use this inline one */}
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-gray-500 mb-4"></div>
        <p className="text-gray-400 text-sm">Loading users...</p>
      </div>
    );
  }

  // Render error state
  if (usersError) {
    return (
      <div className="px-3 py-2 flex flex-col items-center justify-center h-[calc(100vh-14rem)]">
        <div className="text-red-500 mb-2">⚠️</div>
        <p className="text-red-500 text-center mb-4">{usersError}</p>
        <button 
          className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded text-sm" 
          onClick={refreshUsers}
        >
          Try Again
        </button>
      </div>
    );
  }
  
  return (
    <div className="px-3 py-2">
      <UserListHeader onRefresh={refreshUsers} />
      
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
