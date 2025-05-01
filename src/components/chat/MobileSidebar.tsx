
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useChat } from "@/contexts/ChatContext";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Menu, Plus, Users, MessageSquare } from "lucide-react";
import { SearchInput } from "./SearchInput";
import { ChatHeader } from "./ChatHeader";
import { UserList } from "@/components/UserList";
import { RoomList } from "@/components/RoomList";
import { HamburgerMenu } from "@/components/HamburgerMenu";

interface MobileSidebarProps {
  mobileSidebarOpen: boolean;
  setMobileSidebarOpen: (open: boolean) => void;
  handleLogout: () => void;
}

export function MobileSidebar({ 
  mobileSidebarOpen, 
  setMobileSidebarOpen,
  handleLogout
}: MobileSidebarProps) {
  const { isAdmin } = useAuth();
  const { createRoom } = useChat();
  const [searchQuery, setSearchQuery] = useState("");
  const [newRoomName, setNewRoomName] = useState("");
  const [activeTab, setActiveTab] = useState<"rooms" | "users">("rooms");

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoomName.trim() || !isAdmin) return;
    
    await createRoom(newRoomName, "New room created by admin");
    setNewRoomName("");
  };

  return (
    <Sheet open={mobileSidebarOpen} onOpenChange={setMobileSidebarOpen}>
      <SheetTrigger asChild className="absolute top-4 left-4 md:hidden z-10">
        <Button variant="outline" size="icon">
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      
      <SheetContent side="left" className="p-0 w-[85%] max-w-[320px]">
        <div className="flex flex-col h-full overflow-hidden">
          <div className="flex justify-between items-center p-4 border-b">
            <ChatHeader handleLogout={handleLogout} />
            <HamburgerMenu handleLogout={handleLogout} />
          </div>
          
          <SearchInput 
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
          />
          
          <Tabs 
            defaultValue="rooms" 
            value={activeTab}
            onValueChange={(value) => setActiveTab(value as "rooms" | "users")}
            className="flex-1 overflow-hidden"
          >
            <div className="px-4">
              <TabsList className="w-full">
                <TabsTrigger value="rooms" className="flex-1">
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Rooms
                </TabsTrigger>
                <TabsTrigger value="users" className="flex-1">
                  <Users className="h-4 w-4 mr-2" />
                  Users
                </TabsTrigger>
              </TabsList>
            </div>
            
            <TabsContent value="rooms" className="flex flex-col h-full data-[state=active]:flex-1 overflow-hidden">
              {isAdmin && (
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
              )}
              
              <div className="flex-1 overflow-auto p-2">
                <RoomList />
              </div>
            </TabsContent>
            
            <TabsContent value="users" className="flex flex-col h-full data-[state=active]:flex-1 overflow-hidden">
              <div className="flex-1 overflow-auto">
                <UserList />
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </SheetContent>
    </Sheet>
  );
}
