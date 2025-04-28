
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RoomList } from "@/components/RoomList";
import { UserList } from "@/components/UserList";
import { Separator } from "@/components/ui/separator";
import { MessageInput } from "@/components/MessageInput";
import { useChat } from "@/contexts/ChatContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/contexts/AuthContext";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ChatMessage } from "@/components/ChatMessage";
import { FriendRequests } from "@/components/FriendRequests";
import { ProfileSetupModal } from "@/components/ProfileSetupModal";

export default function Chat() {
  const navigate = useNavigate();
  const { currentUser, isAdmin, logout } = useAuth();
  const { 
    currentRoom, 
    selectedUser, 
    messages, 
    privateChats, 
    sendMessage 
  } = useChat();

  const [inputMessage, setInputMessage] = useState("");

  // Get the right messages to display
  const displayMessages = selectedUser 
    ? privateChats[selectedUser.id] || [] 
    : messages;

  // Handler for sending messages
  const handleSendMessage = () => {
    if (inputMessage.trim()) {
      if (selectedUser) {
        sendMessage(inputMessage, undefined, selectedUser.id);
      } else if (currentRoom) {
        sendMessage(inputMessage, currentRoom.id);
      }
      setInputMessage("");
    }
  };

  return (
    <div className="flex h-screen">
      {/* Profile setup modal */}
      <ProfileSetupModal />
      
      {/* Sidebar */}
      <div className="w-64 bg-muted/40 border-r flex flex-col h-full">
        {/* User profile section */}
        <div className="p-4 border-b">
          {currentUser && (
            <div className="flex items-center space-x-3">
              <Avatar>
                <AvatarImage src={currentUser.photoURL || ""} />
                <AvatarFallback>{currentUser.displayName?.[0]}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  {currentUser.displayName}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {currentUser.email}
                </p>
              </div>
            </div>
          )}
          
          <div className="flex mt-4 gap-2">
            {isAdmin && (
              <Button 
                variant="outline" 
                size="sm" 
                className="flex-1"
                onClick={() => navigate("/admin")}
              >
                <Shield className="h-4 w-4 mr-1" />
                Admin
              </Button>
            )}
            <Button 
              variant="outline" 
              size="sm" 
              className="flex-1"
              onClick={() => navigate("/profile")}
            >
              <Settings className="h-4 w-4 mr-1" />
              Profile
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="flex-1"
              onClick={() => logout()}
            >
              Logout
            </Button>
          </div>
        </div>
        
        {/* Friend requests section */}
        <div className="px-3 py-2">
          <FriendRequests />
        </div>
        
        {/* Chat rooms section */}
        <RoomList />
        
        <Separator />
        
        {/* Direct messages section */}
        <UserList />
      </div>
      
      {/* Main chat area */}
      <div className="flex-1 flex flex-col h-full">
        {/* Chat header */}
        <div className="p-4 border-b flex items-center">
          {currentRoom ? (
            <>
              <div className="mr-2 text-2xl">#</div>
              <div>
                <h2 className="font-semibold">{currentRoom.name}</h2>
                <p className="text-xs text-muted-foreground">
                  {currentRoom.description}
                </p>
              </div>
            </>
          ) : selectedUser ? (
            <>
              <Avatar className="mr-2 h-8 w-8">
                <AvatarImage src={selectedUser.photoURL || ""} />
                <AvatarFallback>{selectedUser.displayName?.[0]}</AvatarFallback>
              </Avatar>
              <div>
                <h2 className="font-semibold">{selectedUser.displayName}</h2>
                <p className="text-xs text-muted-foreground">
                  {selectedUser.online ? "Online" : `Last seen: ${new Date(selectedUser.lastSeen).toLocaleString()}`}
                </p>
              </div>
            </>
          ) : null}
        </div>
        
        {/* Messages */}
        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4">
            {displayMessages.map((message) => (
              <ChatMessage 
                key={message.id} 
                message={message} 
                isMine={currentUser?.id === message.senderId} 
              />
            ))}
          </div>
        </ScrollArea>
        
        {/* Message input */}
        <div className="p-4 border-t">
          <MessageInput
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onSubmit={handleSendMessage}
            disabled={!currentRoom && !selectedUser}
          />
        </div>
      </div>
    </div>
  );
}
