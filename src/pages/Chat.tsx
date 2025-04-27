
import { useEffect, useRef } from "react";
import { useChat } from "@/contexts/ChatContext";
import { useAuth } from "@/contexts/AuthContext";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { ChatMessage } from "@/components/ChatMessage";
import { MessageInput } from "@/components/MessageInput";
import { RoomList } from "@/components/RoomList";
import { UserList } from "@/components/UserList";
import { Separator } from "@/components/ui/separator";
import { SidebarProvider, Sidebar, SidebarContent, SidebarTrigger } from "@/components/ui/sidebar";
import { LogOut, Settings } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function Chat() {
  const { currentUser, logout, isAdmin } = useAuth();
  const { currentRoom, messages, privateChats, selectedUser } = useChat();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Scroll to bottom whenever messages change
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, selectedUser && privateChats[selectedUser.id]]);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const handleAdminDashboard = () => {
    navigate("/admin");
  };

  // Determine which messages to display
  const displayMessages = selectedUser 
    ? (privateChats[selectedUser.id] || [])
    : messages;

  return (
    <SidebarProvider>
      <div className="flex h-screen bg-background text-foreground">
        <Sidebar className="w-64 border-r">
          <div className="p-4 border-b flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Avatar>
                <AvatarImage src={currentUser?.photoURL || ""} />
                <AvatarFallback>{currentUser?.displayName?.charAt(0) || "?"}</AvatarFallback>
              </Avatar>
              <div className="text-sm font-medium">{currentUser?.displayName}</div>
            </div>
            <div className="flex items-center gap-1">
              {isAdmin && (
                <Button size="icon" variant="ghost" onClick={handleAdminDashboard}>
                  <Settings className="h-4 w-4" />
                </Button>
              )}
              <Button size="icon" variant="ghost" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <SidebarContent>
            <RoomList />
            <Separator className="my-2" />
            <UserList />
          </SidebarContent>
        </Sidebar>

        <div className="flex-1 flex flex-col">
          <div className="border-b bg-card p-4 flex items-center justify-between">
            <div className="flex items-center">
              <SidebarTrigger />
              <div className="ml-2 font-medium">
                {selectedUser ? selectedUser.displayName : (currentRoom?.name || "Select a chat")}
              </div>
            </div>
            {currentRoom && (
              <div className="text-xs text-muted-foreground">
                {currentRoom.description}
              </div>
            )}
          </div>

          <ScrollArea className="flex-1 p-4">
            {displayMessages.length > 0 ? (
              <div>
                {displayMessages.map((message) => (
                  <ChatMessage key={message.id} message={message} />
                ))}
                <div ref={messagesEndRef} />
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground">
                {currentRoom || selectedUser 
                  ? "No messages yet. Send one to get started!" 
                  : "Select a room or user to start chatting"}
              </div>
            )}
          </ScrollArea>

          {(currentRoom || selectedUser) && (
            <MessageInput 
              roomId={currentRoom?.id} 
              receiverId={selectedUser?.id}
            />
          )}
        </div>
      </div>
    </SidebarProvider>
  );
}
