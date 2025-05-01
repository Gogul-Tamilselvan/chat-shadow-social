
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useChat } from "@/contexts/ChatContext";
import { ProfileSetupModal } from "@/components/ProfileSetupModal";
import { DesktopSidebar } from "@/components/chat/DesktopSidebar";
import { MobileSidebar } from "@/components/chat/MobileSidebar";
import { ChatContent } from "@/components/chat/ChatContent";
import { NotificationDrawer } from "@/components/NotificationDrawer";

const Chat = () => {
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const { 
    currentRoom, 
    setCurrentRoom, 
    messages, 
    selectedUser,
    setSelectedUser
  } = useChat();
  
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [loadingMessages, setLoadingMessages] = useState(false);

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

  return (
    <div className="flex h-screen bg-background dark:bg-background">
      {/* Desktop sidebar with both room list and user list */}
      <DesktopSidebar handleLogout={handleLogout} />
      
      {/* Mobile sidebar with both room list and user list */}
      <MobileSidebar 
        mobileSidebarOpen={mobileSidebarOpen}
        setMobileSidebarOpen={setMobileSidebarOpen}
        handleLogout={handleLogout}
      />
      
      {/* Main content area */}
      <main className="flex-1 flex flex-col">
        {/* Fixed navigation bar to prevent mixing with room name (for mobile only) */}
        <div className="md:hidden h-16 flex items-center justify-between px-4 border-b">
          <button onClick={() => setMobileSidebarOpen(true)} className="p-2">
            <span className="sr-only">Open menu</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>
          </button>
          
          <div className="flex items-center">
            <NotificationDrawer />
          </div>
        </div>
        
        <ChatContent 
          currentRoom={currentRoom}
          selectedUser={selectedUser}
          messages={messages}
          loadingMessages={loadingMessages}
        />
      </main>
      
      <ProfileSetupModal />
    </div>
  );
};

export default Chat;
