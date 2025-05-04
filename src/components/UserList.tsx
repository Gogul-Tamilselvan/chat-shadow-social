
import { useState, useEffect, useMemo } from "react";
import { useChat } from "@/contexts/ChatContext";
import { useAuth } from "@/contexts/AuthContext";
import { ScrollArea } from "@/components/ui/scroll-area";
import { UserListItem } from "./user/UserListItem";
import { UserSearch } from "./user/UserSearch";
import { UserListHeader } from "./user/UserListHeader";
import { UserListEmpty } from "./user/UserListEmpty";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useFriendships } from "@/hooks/useFriendships";
import { User } from "@/types/user";
import { FriendRequests } from "@/components/FriendRequests";

export function UserList() {
  const { selectedUser, setSelectedUser, setCurrentRoom, users } = useChat();
  const { currentUser } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [usersError, setUsersError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>("friends");
  
  const { 
    friendsList, 
    pendingRequests, 
    loading: friendsLoading, 
    handleSendFriendRequest 
  } = useFriendships(users);

  // Filter users based on active tab and search query
  const filteredUsers = useMemo(() => {
    // First filter out current user
    const usersWithoutSelf = users.filter(user => currentUser && user.id !== currentUser.id);
    
    // Then filter by search query
    const searchFiltered = usersWithoutSelf.filter(user => 
      !searchQuery || user.displayName?.toLowerCase().includes(searchQuery.toLowerCase())
    );
    
    // Then filter by tab selection
    if (activeTab === "friends") {
      return searchFiltered.filter(user => friendsList.includes(user.id));
    } else if (activeTab === "pending") {
      return searchFiltered.filter(user => pendingRequests.includes(user.id));
    } else if (activeTab === "all") {
      return searchFiltered;
    }
    
    return searchFiltered;
  }, [users, currentUser, searchQuery, activeTab, friendsList, pendingRequests]);
  
  const handleSelectUser = (user: User) => {
    setSelectedUser(user);
    setCurrentRoom(null); // Clear selected room when selecting a user
  };

  // Show spinner while loading
  if (friendsLoading) {
    return (
      <div className="px-3 py-2 flex flex-col items-center justify-center h-[calc(100vh-14rem)]">
        <Spinner size="md" className="mb-4" />
        <p className="text-gray-400 text-sm">Loading users...</p>
      </div>
    );
  }

  // Show error if any
  if (usersError) {
    return (
      <div className="px-3 py-2 flex flex-col items-center justify-center h-[calc(100vh-14rem)]">
        <div className="text-red-500 mb-2">⚠️</div>
        <p className="text-red-500 text-center mb-4">{usersError}</p>
      </div>
    );
  }
  
  return (
    <div className="px-3 py-2">
      <UserListHeader />
      
      <UserSearch 
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />
      
      <FriendRequests />
      
      <Tabs 
        defaultValue="friends" 
        value={activeTab}
        onValueChange={setActiveTab}
        className="mt-2"
      >
        <TabsList className="w-full grid grid-cols-3">
          <TabsTrigger value="friends">
            Friends {friendsList.length > 0 && `(${friendsList.length})`}
          </TabsTrigger>
          <TabsTrigger value="pending">
            Pending {pendingRequests.length > 0 && `(${pendingRequests.length})`}
          </TabsTrigger>
          <TabsTrigger value="all">All</TabsTrigger>
        </TabsList>
        
        <TabsContent value="friends">
          <ScrollArea className="h-[calc(100vh-20rem)] pr-4 mt-2">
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
                    loading={friendsLoading}
                  />
                ))
              ) : (
                <UserListEmpty query={searchQuery} />
              )}
            </div>
          </ScrollArea>
        </TabsContent>
        
        <TabsContent value="pending">
          <ScrollArea className="h-[calc(100vh-20rem)] pr-4 mt-2">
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
                    loading={friendsLoading}
                  />
                ))
              ) : (
                <UserListEmpty query={searchQuery} />
              )}
            </div>
          </ScrollArea>
        </TabsContent>
        
        <TabsContent value="all">
          <ScrollArea className="h-[calc(100vh-20rem)] pr-4 mt-2">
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
                    loading={friendsLoading}
                  />
                ))
              ) : (
                <UserListEmpty query={searchQuery} />
              )}
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  );
}
