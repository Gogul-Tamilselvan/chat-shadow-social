
import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { ref, onValue, push, set, remove, get, query, orderByChild, equalTo, update } from "firebase/database";
import { db } from "@/lib/firebase";
import { useAuth } from "@/contexts/AuthContext";

// Types
export interface Room {
  id: string;
  name: string;
  description: string;
  createdBy: string;
  createdAt: string;
  isDefault?: boolean;
}

export interface Message {
  id: string;
  text: string;
  senderId: string;
  senderName: string;
  senderPhotoURL?: string;
  timestamp: string;
  roomId?: string;
  receiverId?: string;
}

// Re-export User from our types with the correct syntax
export type { User } from "@/types/user";

// Import User type directly for usage inside this file
import type { User } from "@/types/user";

interface ChatContextType {
  rooms: Room[];
  defaultRoom: Room | null;
  currentRoom: Room | null;
  messages: Message[];
  privateChats: { [userId: string]: Message[] };
  users: User[];
  selectedUser: User | null;
  createRoom: (name: string, description: string) => Promise<void>;
  setRoomAsDefault: (roomId: string) => Promise<void>;
  deleteRoom: (roomId: string) => Promise<void>;
  sendMessage: (text: string, roomId?: string, receiverId?: string) => Promise<void>;
  setCurrentRoom: (room: Room | null) => void;
  setSelectedUser: (user: User | null) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const useChat = () => {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error("useChat must be used within a ChatProvider");
  }
  return context;
};

export const ChatProvider = ({ children }: { children: ReactNode }) => {
  const { currentUser } = useAuth();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [defaultRoom, setDefaultRoom] = useState<Room | null>(null);
  const [currentRoom, setCurrentRoom] = useState<Room | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [privateChats, setPrivateChats] = useState<{ [userId: string]: Message[] }>({});
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  // Load rooms
  useEffect(() => {
    const roomsRef = ref(db, "rooms");
    const unsubscribe = onValue(roomsRef, (snapshot) => {
      if (!snapshot.exists()) return;
      
      const roomsData = snapshot.val();
      const roomsList: Room[] = [];
      let defaultRoomData: Room | null = null;
      
      Object.keys(roomsData).forEach((roomId) => {
        const room = {
          id: roomId,
          ...roomsData[roomId]
        };
        
        roomsList.push(room);
        if (room.isDefault) {
          defaultRoomData = room;
        }
      });
      
      setRooms(roomsList);
      setDefaultRoom(defaultRoomData);
      
      // If no current room is selected, and there's a default room, set it as current
      if (!currentRoom && defaultRoomData) {
        setCurrentRoom(defaultRoomData);
      }
    });
    
    return () => unsubscribe();
  }, [currentRoom]);

  // Load users
  useEffect(() => {
    const usersRef = ref(db, "users");
    const unsubscribe = onValue(usersRef, (snapshot) => {
      if (!snapshot.exists()) return;
      
      const usersData = snapshot.val();
      const usersList: User[] = [];
      
      Object.keys(usersData).forEach((userId) => {
        usersList.push({
          id: userId,
          ...usersData[userId]
        });
      });
      
      setUsers(usersList);
    });
    
    return () => unsubscribe();
  }, []);

  // Load room messages
  useEffect(() => {
    if (!currentRoom) {
      setMessages([]);
      return;
    }
    
    const messagesRef = ref(db, `messages/rooms/${currentRoom.id}`);
    const unsubscribe = onValue(messagesRef, (snapshot) => {
      const messagesList: Message[] = [];
      
      if (snapshot.exists()) {
        const messagesData = snapshot.val();
        
        Object.keys(messagesData).forEach((messageId) => {
          messagesList.push({
            id: messageId,
            ...messagesData[messageId]
          });
        });
      }
      
      // Sort messages by timestamp
      messagesList.sort((a, b) => 
        new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      );
      
      setMessages(messagesList);
    });
    
    return () => unsubscribe();
  }, [currentRoom]);

  // Load private messages
  useEffect(() => {
    if (!currentUser) return;
    
    // Listen for all private messages involving the current user
    const privateMessagesRef = ref(db, `messages/private/${currentUser.id}`);
    const unsubscribe = onValue(privateMessagesRef, (snapshot) => {
      if (!snapshot.exists()) return;
      
      const data = snapshot.val();
      const chats: { [userId: string]: Message[] } = {};
      
      // Process all users the current user has chatted with
      Object.keys(data).forEach((otherUserId) => {
        const messagesData = data[otherUserId];
        const messagesList: Message[] = [];
        
        Object.keys(messagesData).forEach((messageId) => {
          messagesList.push({
            id: messageId,
            ...messagesData[messageId]
          });
        });
        
        // Sort messages by timestamp
        messagesList.sort((a, b) => 
          new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
        );
        
        chats[otherUserId] = messagesList;
      });
      
      setPrivateChats(chats);
    });
    
    return () => unsubscribe();
  }, [currentUser]);

  // Create a new room
  const createRoom = async (name: string, description: string) => {
    if (!currentUser) return;
    
    const roomsRef = ref(db, "rooms");
    const newRoomRef = push(roomsRef);
    
    await set(newRoomRef, {
      name,
      description,
      createdBy: currentUser.id,
      createdAt: new Date().toISOString(),
      isDefault: false
    });
  };

  // Set a room as default
  const setRoomAsDefault = async (roomId: string) => {
    // First, remove default flag from all rooms
    const roomsRef = ref(db, "rooms");
    const snapshot = await get(roomsRef);
    
    if (snapshot.exists()) {
      const roomsData = snapshot.val();
      
      // Create updates object
      const updates: Record<string, any> = {};
      
      // Set all rooms to not default
      Object.keys(roomsData).forEach((id) => {
        updates[`${id}/isDefault`] = false;
      });
      
      // Set selected room to default
      updates[`${roomId}/isDefault`] = true;
      
      // Update the database with all changes atomically
      await update(roomsRef, updates);
    }
  };

  // Delete a room
  const deleteRoom = async (roomId: string) => {
    // Can't delete default room
    const roomRef = ref(db, `rooms/${roomId}`);
    const snapshot = await get(roomRef);
    
    if (snapshot.exists() && snapshot.val().isDefault) {
      throw new Error("Cannot delete the default room");
    }
    
    // Delete room and all its messages
    await remove(roomRef);
    
    // Also remove the messages for this room
    const messagesRef = ref(db, `messages/rooms/${roomId}`);
    await remove(messagesRef);
    
    // If current room is deleted, set to default room
    if (currentRoom?.id === roomId) {
      setCurrentRoom(defaultRoom);
    }
  };

  // Send a message
  const sendMessage = async (text: string, roomId?: string, receiverId?: string) => {
    if (!currentUser) return;
    
    const timestamp = new Date().toISOString();
    const messageData = {
      text,
      senderId: currentUser.id,
      senderName: currentUser.displayName || "Anonymous",
      senderPhotoURL: currentUser.photoURL,
      timestamp
    };

    if (roomId) {
      // Send to room
      const messageRef = ref(db, `messages/rooms/${roomId}`);
      await push(messageRef, messageData);
    } else if (receiverId) {
      // Send private message - store for both sender and receiver
      const senderRef = ref(db, `messages/private/${currentUser.id}/${receiverId}`);
      const receiverRef = ref(db, `messages/private/${receiverId}/${currentUser.id}`);
      
      const newMessageRef = push(senderRef);
      const messageId = newMessageRef.key;
      
      await set(newMessageRef, messageData);
      await set(ref(db, `messages/private/${receiverId}/${currentUser.id}/${messageId}`), messageData);
    }
  };

  const value: ChatContextType = {
    rooms,
    defaultRoom,
    currentRoom,
    messages,
    privateChats,
    users,
    selectedUser,
    createRoom,
    setRoomAsDefault,
    deleteRoom,
    sendMessage,
    setCurrentRoom,
    setSelectedUser
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
};
