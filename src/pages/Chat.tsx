
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useChat } from "@/contexts/ChatContext";
import { ProfileSetupModal } from "@/components/ProfileSetupModal";
import { DesktopSidebar } from "@/components/chat/DesktopSidebar";
import { MobileSidebar } from "@/components/chat/MobileSidebar";
import { ChatContent } from "@/components/chat/ChatContent";
import { useIsMobile } from "@/hooks/use-mobile";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import { NotificationDrawer } from "@/components/NotificationDrawer";
import { ChatHeader } from "@/components/chat/ChatHeader";

const Chat = () => {
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const { 
    currentRoom, 
    setCurrentRoom, 
    messages, 
    selectedUser,
    setSelectedUser,
    privateChats
  } = useChat();
  
  const isMobile = useIsMobile();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [loadingMessages, setLoadingMessages] = useState(false);
  
  // Determine which messages to display based on selection
  const displayMessages = selectedUser && !currentRoom && privateChats[selectedUser.id] 
    ? privateChats[selectedUser.id]
    : messages;

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  useEffect(() => {
    setMobileSidebarOpen(false);
  }, [currentRoom, selectedUser]);
  
  // Add logging for debugging
  useEffect(() => {
    if (selectedUser) {
      console.log(`Selected user: ${selectedUser.displayName} (${selectedUser.id})`);
      if (privateChats[selectedUser.id]) {
        console.log(`Found ${privateChats[selectedUser.id].length} private messages`);
      } else {
        console.log("No private messages found for this user");
      }
    }
  }, [selectedUser, privateChats]);

  return (
    <div className="flex h-screen bg-background dark:bg-background overflow-hidden">
      {/* Desktop sidebar with both room list and user list */}
      <DesktopSidebar handleLogout={handleLogout} />
      
      {/* Mobile sidebar with both room list and user list */}
      <MobileSidebar 
        mobileSidebarOpen={mobileSidebarOpen}
        setMobileSidebarOpen={setMobileSidebarOpen}
        handleLogout={handleLogout}
      />
      
      {/* Main content area */}
      <main className="flex-1 flex flex-col w-full overflow-hidden">
        {/* Fixed navigation bar for mobile */}
        {isMobile && (
          <div className="h-16 flex items-center justify-between px-4 border-b">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => setMobileSidebarOpen(true)} 
              className="md:hidden"
            >
              <Menu className="h-5 w-5" />
              <span className="sr-only">Open menu</span>
            </Button>
            <h2 className="text-lg font-semibold">ChatApp</h2>
            <NotificationDrawer />
          </div>
        )}
        
        {/* Desktop header */}
        {!isMobile && <ChatHeader handleLogout={handleLogout} />}
        
        {/* Chat content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <ChatContent 
            currentRoom={currentRoom}
            selectedUser={selectedUser}
            messages={displayMessages}
            loadingMessages={loadingMessages}
          />
        </div>
      </main>
      
      <ProfileSetupModal />
    </div>
  );
};

export default Chat;
