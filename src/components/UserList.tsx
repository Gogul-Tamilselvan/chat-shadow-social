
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
import { collection, getDocs, onSnapshot } from "firebase/firestore";
import { firestore } from "@/lib/firebase";
import { User } from "@/types/user";
import { useFriendships } from "@/hooks/useFriendships";

export function UserList() {
  const { selectedUser, setSelectedUser, setCurrentRoom } = useChat();
  const { currentUser } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [users, setUsers] = useState<User[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [usersError, setUsersError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>("all");
  
  const { 
    friendsList, 
    pendingRequests, 
    loading, 
    handleSendFriendRequest 
  } = useFriendships(users);

  // Fetch users directly from Firestore
  useEffect(() => {
    setLoadingUsers(true);
    setUsersError(null);
    
    try {
      console.log("Setting up Firestore users listener in UserList");
      const usersCollection = collection(firestore, "users");
      
      const unsubscribe = onSnapshot(
        usersCollection,
        (snapshot) => {
          try {
            const usersList: User[] = [];
            
            snapshot.forEach((doc) => {
              const userData = doc.data();
              usersList.push({
                id: doc.id,
                displayName: userData.displayName || "Anonymous",
                email: userData.email || "",
                photoURL: userData.photoURL || "",
                online: userData.online || false,
                lastSeen: userData.lastSeen || new Date().toISOString(),
                isAdmin: userData.isAdmin || false,
                isSuperUser: userData.isSuperUser || false,
                about: userData.about || "",
                gender: userData.gender || "",
                age: userData.age
              } as User);
            });
            
            console.log(`Loaded ${usersList.length} users from Firestore in UserList component`);
            setUsers(usersList);
            setLoadingUsers(false);
          } catch (error) {
            console.error("Error processing users data:", error);
            setUsersError("Error loading users. Please try again.");
            setLoadingUsers(false);
          }
        },
        (error) => {
          console.error("Firestore listener error:", error);
          setUsersError("Failed to load users: " + error.message);
          setLoadingUsers(false);
        }
      );

      return () => unsubscribe();
    } catch (error: any) {
      console.error("Error setting up Firestore listener:", error);
      setUsersError("Failed to connect to user database");
      setLoadingUsers(false);
      return () => {};
    }
  }, []);

  const refreshUsers = async () => {
    setLoadingUsers(true);
    setUsersError(null);
    
    try {
      console.log("Manually refreshing users from Firestore...");
      const usersCollection = collection(firestore, "users");
      const snapshot = await getDocs(usersCollection);
      
      const usersList: User[] = [];
      snapshot.forEach((doc) => {
        const userData = doc.data();
        usersList.push({
          id: doc.id,
          displayName: userData.displayName || "Anonymous",
          email: userData.email || "",
          photoURL: userData.photoURL || "",
          online: userData.online || false,
          lastSeen: userData.lastSeen || new Date().toISOString(),
          isAdmin: userData.isAdmin || false,
          isSuperUser: userData.isSuperUser || false,
          about: userData.about || "",
          gender: userData.gender || "",
          age: userData.age
        } as User);
      });
      
      console.log(`Refreshed ${usersList.length} users from Firestore`);
      setUsers(usersList);
    } catch (error: any) {
      console.error("Error manually refreshing users:", error);
      setUsersError("Failed to refresh users: " + error.message);
    } finally {
      setLoadingUsers(false);
    }
  };
  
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
    }
    
    return searchFiltered;
  }, [users, currentUser, searchQuery, activeTab, friendsList, pendingRequests]);
  
  const handleSelectUser = (user: User) => {
    setSelectedUser(user);
    setCurrentRoom(null); // Clear selected room when selecting a user
  };

  // Render loading state
  if (loadingUsers) {
    return (
      <div className="px-3 py-2 flex flex-col items-center justify-center h-[calc(100vh-14rem)]">
        <Spinner size="md" className="mb-4" />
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
      
      <Tabs 
        defaultValue="all" 
        value={activeTab}
        onValueChange={setActiveTab}
        className="mt-2"
      >
        <TabsList className="w-full grid grid-cols-3">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="friends">
            Friends {friendsList.length > 0 && `(${friendsList.length})`}
          </TabsTrigger>
          <TabsTrigger value="pending">
            Pending {pendingRequests.length > 0 && `(${pendingRequests.length})`}
          </TabsTrigger>
        </TabsList>
      </Tabs>
      
      <ScrollArea className="h-[calc(100vh-18rem)] pr-4 mt-2">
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
