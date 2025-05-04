
import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { ref, onValue, push, set, remove, get, update } from "firebase/database";
import { db, firestore } from "@/lib/firebase";
import { getDocs, collection, onSnapshot, query } from "firebase/firestore";
import { useAuth } from "@/contexts/AuthContext";
import type { User } from "@/types/user";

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
  isGif?: boolean;
}

interface ChatContextType {
  rooms: Room[];
  defaultRoom: Room | null;
  currentRoom: Room | null;
  messages: Message[];
  privateChats: { [userId: string]: Message[] };
  users: User[];
  loadingUsers: boolean;
  loadingMessages: boolean;
  usersError: string | null;
  selectedUser: User | null;
  createRoom: (name: string, description: string) => Promise<void>;
  setRoomAsDefault: (roomId: string) => Promise<void>;
  deleteRoom: (roomId: string) => Promise<void>;
  sendMessage: (text: string, roomId?: string, receiverId?: string, isGif?: boolean) => Promise<void>;
  setCurrentRoom: (room: Room | null) => void;
  setSelectedUser: (user: User | null) => void;
  refreshUsers: () => Promise<void>;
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
  const [loadingUsers, setLoadingUsers] = useState<boolean>(true);
  const [loadingMessages, setLoadingMessages] = useState<boolean>(false);
  const [usersError, setUsersError] = useState<string | null>(null);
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
          ...roomsData[roomId],
        };
        roomsList.push(room);
        if (room.isDefault) {
          defaultRoomData = room;
        }
      });

      setRooms(roomsList);
      setDefaultRoom(defaultRoomData);

      if (!currentRoom && defaultRoomData) {
        setCurrentRoom(defaultRoomData);
      }
    });

    return () => unsubscribe();
  }, [currentRoom]);

  // Fetch users from Firestore
  useEffect(() => {
    setLoadingUsers(true);
    setUsersError(null);
    
    try {
      console.log("Setting up Firestore users listener");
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
                displayName: userData.displayName,
                email: userData.email,
                photoURL: userData.photoURL,
                online: userData.online || false,
                lastSeen: userData.lastSeen,
                isAdmin: userData.isAdmin || false,
                isSuperUser: userData.isSuperUser || false,
                about: userData.about,
                gender: userData.gender,
                age: userData.age
              } as User);
            });
            
            console.log(`Loaded ${usersList.length} users from Firestore`);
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

  // Function to manually refresh users from Firestore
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
          displayName: userData.displayName,
          email: userData.email,
          photoURL: userData.photoURL,
          online: userData.online || false,
          lastSeen: userData.lastSeen,
          isAdmin: userData.isAdmin || false,
          isSuperUser: userData.isSuperUser || false,
          about: userData.about,
          gender: userData.gender,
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

  // Load messages from room
  useEffect(() => {
    if (!currentRoom) {
      setMessages([]);
      return;
    }

    setLoadingMessages(true);

    const messagesRef = ref(db, `messages/rooms/${currentRoom.id}`);
    const unsubscribe = onValue(messagesRef, (snapshot) => {
      const messagesList: Message[] = [];

      if (snapshot.exists()) {
        const messagesData = snapshot.val();
        Object.keys(messagesData).forEach((messageId) => {
          messagesList.push({ 
            id: messageId, 
            ...messagesData[messageId],
            roomId: currentRoom.id // Ensure roomId is set
          });
        });
      }

      messagesList.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
      setMessages(messagesList);
      setLoadingMessages(false);
    }, (error) => {
      console.error("Error fetching room messages:", error);
      setLoadingMessages(false);
    });

    return () => unsubscribe();
  }, [currentRoom]);

  // Load private messages
  useEffect(() => {
    if (!currentUser) return;
    if (!selectedUser) {
      return;
    }

    console.log(`Setting up private chat listener for ${currentUser.id} with ${selectedUser.id}`);
    setLoadingMessages(true);

    const privateMessagesRef = ref(db, `messages/private/${currentUser.id}/${selectedUser.id}`);
    const unsubscribe = onValue(privateMessagesRef, (snapshot) => {
      const messagesList: Message[] = [];
      
      if (snapshot.exists()) {
        const messagesData = snapshot.val();
        Object.keys(messagesData).forEach((messageId) => {
          messagesList.push({ 
            id: messageId, 
            ...messagesData[messageId],
            receiverId: selectedUser.id // Ensure receiverId is set
          });
        });
      }
      
      messagesList.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
      console.log(`Loaded ${messagesList.length} private messages with ${selectedUser.id}`);
      
      setPrivateChats(prev => ({
        ...prev,
        [selectedUser.id]: messagesList
      }));
      setLoadingMessages(false);
    }, (error) => {
      console.error("Error loading private messages:", error);
      setLoadingMessages(false);
    });

    return () => unsubscribe();
  }, [currentUser, selectedUser]);

  const createRoom = async (name: string, description: string) => {
    if (!currentUser) return;

    const roomsRef = ref(db, "rooms");
    const newRoomRef = push(roomsRef);

    await set(newRoomRef, {
      name,
      description,
      createdBy: currentUser.id,
      createdAt: new Date().toISOString(),
      isDefault: false,
    });
  };

  const setRoomAsDefault = async (roomId: string) => {
    const roomsRef = ref(db, "rooms");
    const snapshot = await get(roomsRef);

    if (snapshot.exists()) {
      const roomsData = snapshot.val();
      const updates: Record<string, any> = {};

      Object.keys(roomsData).forEach((id) => {
        updates[`${id}/isDefault`] = false;
      });

      updates[`${roomId}/isDefault`] = true;
      await update(roomsRef, updates);
    }
  };

  const deleteRoom = async (roomId: string) => {
    const roomRef = ref(db, `rooms/${roomId}`);
    const snapshot = await get(roomRef);

    if (snapshot.exists() && snapshot.val().isDefault) {
      throw new Error("Cannot delete the default room");
    }

    await remove(roomRef);
    await remove(ref(db, `messages/rooms/${roomId}`));

    if (currentRoom?.id === roomId) {
      setCurrentRoom(defaultRoom);
    }
  };

  const sendMessage = async (text: string, roomId?: string, receiverId?: string, isGif: boolean = false) => {
    if (!currentUser) return;

    const timestamp = new Date().toISOString();
    const messageData = {
      text,
      senderId: currentUser.id,
      senderName: currentUser.displayName || "Anonymous",
      senderPhotoURL: currentUser.photoURL,
      timestamp,
      isGif
    };

    console.log(`Sending message: roomId=${roomId}, receiverId=${receiverId}, isGif=${isGif}`);

    try {
      if (roomId) {
        // Send message to a room
        const messageRef = ref(db, `messages/rooms/${roomId}`);
        await push(messageRef, {
          ...messageData,
          roomId // Add roomId to message data for room messages
        });
        console.log(`Message sent to room: ${roomId}`);
      } else if (receiverId) {
        // Send private message - store in private messages path
        console.log(`Sending private message to ${receiverId}`);
        
        // Create messages in both sender's and receiver's paths
        const senderRef = ref(db, `messages/private/${currentUser.id}/${receiverId}`);
        const receiverRef = ref(db, `messages/private/${receiverId}/${currentUser.id}`);
        
        // Create a new message with the same ID in both user paths
        const newMessageRef = push(senderRef);
        const messageId = newMessageRef.key;
        
        if (messageId) {
          const privateMessageData = {
            ...messageData,
            receiverId // Add receiverId to message data for private messages
          };
          
          // Save the same message to both sender and receiver paths
          await set(ref(db, `messages/private/${currentUser.id}/${receiverId}/${messageId}`), privateMessageData);
          await set(ref(db, `messages/private/${receiverId}/${currentUser.id}/${messageId}`), privateMessageData);
          
          console.log(`Private message sent successfully with ID: ${messageId}`);
        }
      }
    } catch (error) {
      console.error("Error sending message:", error);
      throw error;
    }
  };

  const value: ChatContextType = {
    rooms,
    defaultRoom,
    currentRoom,
    messages,
    privateChats,
    users,
    loadingUsers,
    loadingMessages,
    usersError,
    selectedUser,
    createRoom,
    setRoomAsDefault,
    deleteRoom,
    sendMessage,
    setCurrentRoom,
    setSelectedUser,
    refreshUsers,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};
