
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useChat } from "@/contexts/ChatContext";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { ChatMessage } from "@/components/ChatMessage";
import { MessageInput } from "@/components/MessageInput";
import { ProfileSetupModal } from "@/components/ProfileSetupModal";
import { ProfileEditButton } from "@/components/ProfileEditButton";
import { LogOut, Menu, Plus, Search, Shield, Users } from "lucide-react";

const Chat = () => {
  const navigate = useNavigate();
  const { currentUser, logout, isAdmin, isSuperUser } = useAuth();
  const { 
    rooms, 
    currentRoom, 
    setCurrentRoom, 
    messages, 
    createRoom,
    privateChats,
    selectedUser,
    setSelectedUser,
    users
  } = useChat();
  
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [newRoomName, setNewRoomName] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"rooms" | "users">("rooms");

  // Loading states
  const [loadingRooms, setLoadingRooms] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Filter rooms and users based on search query
  const filteredRooms = rooms.filter(room => 
    room.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  const filteredUsers = users.filter(user => 
    user.id !== currentUser?.id && 
    user.displayName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Handle room creation
  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoomName.trim()) return;
    
    await createRoom(newRoomName, "New room created by " + (currentUser?.displayName || "user"));
    setNewRoomName("");
  };

  // Handle logout
  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  // Close mobile sidebar when selecting a room or user
  useEffect(() => {
    setMobileSidebarOpen(false);
  }, [currentRoom, selectedUser]);

  return (
    <div className="flex h-screen bg-background dark:bg-background">
      <Sheet open={mobileSidebarOpen} onOpenChange={setMobileSidebarOpen}>
        <SheetTrigger asChild className="absolute top-4 left-4 md:hidden">
          <Button variant="outline" size="icon">
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        
        <aside className={cn("pb-12 w-72 border-r bg-card hidden md:block")}>
          <div className="flex flex-col h-full">
            <div className="px-4 py-3 flex items-center justify-between border-b">
              <h2 className="text-lg font-semibold">ChatApp</h2>
              <div className="flex gap-2">
                {currentUser && isAdmin && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate("/admin")}
                    className="flex items-center gap-1"
                  >
                    <Shield className="h-4 w-4" />
                    <span className="hidden sm:inline">Admin</span>
                  </Button>
                )}
                {currentUser && isSuperUser && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate("/superadmin")}
                    className="flex items-center gap-1"
                  >
                    <Shield className="h-4 w-4" />
                    <span className="hidden sm:inline">Super Admin</span>
                  </Button>
                )}
                <ProfileEditButton />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  className="flex items-center gap-1"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">Logout</span>
                </Button>
              </div>
            </div>
            
            <div className="p-4">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search..."
                  className="pl-8"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            
            <Tabs 
              defaultValue="rooms" 
              value={activeTab}
              onValueChange={(value) => setActiveTab(value as "rooms" | "users")}
              className="flex-1 overflow-hidden"
            >
              <div className="px-4">
                <TabsList className="w-full">
                  <TabsTrigger value="rooms" className="flex-1">
                    Rooms
                  </TabsTrigger>
                  <TabsTrigger value="users" className="flex-1">
                    Users
                  </TabsTrigger>
                </TabsList>
              </div>
              
              <TabsContent value="rooms" className="flex flex-col h-full data-[state=active]:flex-1">
                <div className="p-4 border-b">
                  <form onSubmit={handleCreateRoom} className="flex gap-2">
                    <Input
                      placeholder="New room name"
                      value={newRoomName}
                      onChange={(e) => setNewRoomName(e.target.value)}
                      className="flex-1"
                    />
                    <Button type="submit" size="icon" disabled={!newRoomName.trim()}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </form>
                </div>
                
                <div className="flex-1 overflow-auto p-2">
                  {loadingRooms ? (
                    <div className="flex items-center justify-center h-full">
                      <p className="text-sm text-muted-foreground">Loading rooms...</p>
                    </div>
                  ) : filteredRooms.length === 0 ? (
                    <div className="flex items-center justify-center h-full">
                      <p className="text-sm text-muted-foreground">No rooms found</p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      {filteredRooms.map((room) => (
                        <Button
                          key={room.id}
                          variant={currentRoom?.id === room.id ? "secondary" : "ghost"}
                          className="w-full justify-start"
                          onClick={() => {
                            setCurrentRoom(room);
                            setSelectedUser(null);
                          }}
                        >
                          # {room.name}
                        </Button>
                      ))}
                    </div>
                  )}
                </div>
              </TabsContent>
              
              <TabsContent value="users" className="flex flex-col h-full data-[state=active]:flex-1">
                <div className="flex-1 overflow-auto p-2">
                  {loadingUsers ? (
                    <div className="flex items-center justify-center h-full">
                      <p className="text-sm text-muted-foreground">Loading users...</p>
                    </div>
                  ) : filteredUsers.length === 0 ? (
                    <div className="flex items-center justify-center h-full">
                      <p className="text-sm text-muted-foreground">No users found</p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      {filteredUsers.map((user) => (
                        <Button
                          key={user.id}
                          variant={selectedUser?.id === user.id ? "secondary" : "ghost"}
                          className="w-full justify-start"
                          onClick={() => {
                            setSelectedUser(user);
                            setCurrentRoom(null);
                          }}
                        >
                          <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${user.online ? 'bg-green-500' : 'bg-gray-400'}`} />
                            {user.displayName}
                          </div>
                        </Button>
                      ))}
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </aside>
        
        <SheetContent side="left" className="p-0">
          <div className="flex flex-col h-full">
            <div className="px-4 py-3 flex items-center justify-between border-b">
              <h2 className="text-lg font-semibold">ChatApp</h2>
              <div className="flex gap-1">
                {currentUser && isAdmin && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate("/admin")}
                    className="flex items-center gap-1"
                  >
                    <Shield className="h-4 w-4" />
                  </Button>
                )}
                {currentUser && isSuperUser && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate("/superadmin")}
                    className="flex items-center gap-1"
                  >
                    <Shield className="h-4 w-4" />
                  </Button>
                )}
                <ProfileEditButton />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  className="flex items-center gap-1"
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            <div className="p-4">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search..."
                  className="pl-8"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            
            <Tabs 
              defaultValue="rooms" 
              value={activeTab}
              onValueChange={(value) => setActiveTab(value as "rooms" | "users")}
              className="flex-1 overflow-hidden"
            >
              <div className="px-4">
                <TabsList className="w-full">
                  <TabsTrigger value="rooms" className="flex-1">
                    <Users className="h-4 w-4 mr-2" />
                    Rooms
                  </TabsTrigger>
                  <TabsTrigger value="users" className="flex-1">
                    <Users className="h-4 w-4 mr-2" />
                    Users
                  </TabsTrigger>
                </TabsList>
              </div>
              
              <TabsContent value="rooms" className="flex flex-col h-full data-[state=active]:flex-1">
                <div className="p-4 border-b">
                  <form onSubmit={handleCreateRoom} className="flex gap-2">
                    <Input
                      placeholder="New room name"
                      value={newRoomName}
                      onChange={(e) => setNewRoomName(e.target.value)}
                      className="flex-1"
                    />
                    <Button type="submit" size="icon" disabled={!newRoomName.trim()}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </form>
                </div>
                
                <div className="flex-1 overflow-auto p-2">
                  {loadingRooms ? (
                    <div className="flex items-center justify-center h-full">
                      <p className="text-sm text-muted-foreground">Loading rooms...</p>
                    </div>
                  ) : filteredRooms.length === 0 ? (
                    <div className="flex items-center justify-center h-full">
                      <p className="text-sm text-muted-foreground">No rooms found</p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      {filteredRooms.map((room) => (
                        <Button
                          key={room.id}
                          variant={currentRoom?.id === room.id ? "secondary" : "ghost"}
                          className="w-full justify-start"
                          onClick={() => {
                            setCurrentRoom(room);
                            setSelectedUser(null);
                          }}
                        >
                          # {room.name}
                        </Button>
                      ))}
                    </div>
                  )}
                </div>
              </TabsContent>
              
              <TabsContent value="users" className="flex flex-col h-full data-[state=active]:flex-1">
                <div className="flex-1 overflow-auto p-2">
                  {loadingUsers ? (
                    <div className="flex items-center justify-center h-full">
                      <p className="text-sm text-muted-foreground">Loading users...</p>
                    </div>
                  ) : filteredUsers.length === 0 ? (
                    <div className="flex items-center justify-center h-full">
                      <p className="text-sm text-muted-foreground">No users found</p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      {filteredUsers.map((user) => (
                        <Button
                          key={user.id}
                          variant={selectedUser?.id === user.id ? "secondary" : "ghost"}
                          className="w-full justify-start"
                          onClick={() => {
                            setSelectedUser(user);
                            setCurrentRoom(null);
                          }}
                        >
                          <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${user.online ? 'bg-green-500' : 'bg-gray-400'}`} />
                            {user.displayName}
                          </div>
                        </Button>
                      ))}
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </SheetContent>
        
        <main className="flex-1 flex flex-col">
          {currentRoom || selectedUser ? (
            <>
              <div className="border-b p-4">
                <h2 className="font-semibold">
                  {currentRoom ? `#${currentRoom.name}` : `Chat with ${selectedUser?.displayName}`}
                </h2>
              </div>
              
              <div className="flex-1 overflow-auto p-4 space-y-4">
                {loadingMessages ? (
                  <div className="flex items-center justify-center h-full">
                    <p className="text-sm text-muted-foreground">Loading messages...</p>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex items-center justify-center h-full">
                    <p className="text-sm text-muted-foreground">No messages yet</p>
                  </div>
                ) : (
                  messages.map((message) => (
                    <ChatMessage 
                      key={message.id} 
                      message={message} 
                    />
                  ))
                )}
              </div>
              
              <MessageInput 
                roomId={currentRoom?.id} 
                receiverId={selectedUser?.id}
              />
            </>
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <h2 className="text-2xl font-bold mb-2">Welcome to ChatApp</h2>
                <p className="text-muted-foreground">
                  Select a room or user to start chatting
                </p>
              </div>
            </div>
          )}
        </main>
      </Sheet>
      
      <ProfileSetupModal />
    </div>
  );
};

export default Chat;
