
import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { ref, onValue, push, set, remove, get, update } from "firebase/database";
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  onSnapshot, 
  query, 
  where,
  Timestamp,
  orderBy,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  writeBatch
} from "firebase/firestore";
import { db, firestore } from "@/lib/firebase";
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

  // Load rooms from Firestore
  useEffect(() => {
    if (!currentUser) return;
    
    console.log("Setting up Firestore rooms listener");
    const roomsCollection = collection(firestore, "rooms");
    
    const unsubscribe = onSnapshot(
      roomsCollection,
      (snapshot) => {
        const roomsList: Room[] = [];
        let defaultRoomData: Room | null = null;
        
        snapshot.forEach((doc) => {
          const roomData = doc.data();
          const room = {
            id: doc.id,
            name: roomData.name,
            description: roomData.description,
            createdBy: roomData.createdBy,
            createdAt: roomData.createdAt,
            isDefault: roomData.isDefault || false
          };
          
          roomsList.push(room);
          if (room.isDefault) {
            defaultRoomData = room;
          }
        });
        
        setRooms(roomsList);
        setDefaultRoom(defaultRoomData);
        
        // Only set current room to default if no room or user is selected
        if (!currentRoom && !selectedUser && defaultRoomData) {
          setCurrentRoom(defaultRoomData);
        }
      },
      (error) => {
        console.error("Error loading rooms:", error);
      }
    );
    
    return () => unsubscribe();
  }, [currentUser, currentRoom, selectedUser]);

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
      const snapshot = await getDocs(query(usersCollection));
      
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

  // Load messages from room - using Realtime DB
  useEffect(() => {
    if (!currentUser) return;
    if (!currentRoom) {
      setMessages([]);
      return;
    }
    
    // If we're displaying a private chat, don't load room messages
    if (selectedUser) return;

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
  }, [currentRoom, currentUser, selectedUser]);

  // Load private messages - using Realtime DB
  useEffect(() => {
    if (!currentUser) return;
    if (!selectedUser) {
      // Clear private chats when no user is selected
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
    
    // Create a room in Firestore
    try {
      const roomData = {
        name,
        description,
        createdBy: currentUser.id,
        createdAt: new Date().toISOString(),
        isDefault: false,
      };
      
      await addDoc(collection(firestore, "rooms"), roomData);
    } catch (error) {
      console.error("Error creating room:", error);
      throw error;
    }
  };

  const setRoomAsDefault = async (roomId: string) => {
    try {
      // First, clear default flag from all rooms
      const roomsCollection = collection(firestore, "rooms");
      const snapshot = await getDocs(roomsCollection);
      
      const batch = writeBatch(firestore);
      
      snapshot.forEach((document) => {
        const roomRef = doc(firestore, "rooms", document.id);
        batch.update(roomRef, { isDefault: document.id === roomId });
      });
      
      await batch.commit();
    } catch (error) {
      console.error("Error setting room as default:", error);
      throw error;
    }
  };

  const deleteRoom = async (roomId: string) => {
    try {
      // Check if it's the default room
      const roomDoc = await getDoc(doc(firestore, "rooms", roomId));
      if (roomDoc.exists() && roomDoc.data().isDefault) {
        throw new Error("Cannot delete the default room");
      }
      
      // Delete the room document
      await deleteDoc(doc(firestore, "rooms", roomId));
      
      // Delete room messages from Realtime DB
      await remove(ref(db, `messages/rooms/${roomId}`));
      
      if (currentRoom?.id === roomId) {
        setCurrentRoom(defaultRoom);
      }
    } catch (error) {
      console.error("Error deleting room:", error);
      throw error;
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
        // Send message to a room - use Realtime DB
        const messageRef = ref(db, `messages/rooms/${roomId}`);
        await push(messageRef, {
          ...messageData,
          roomId // Add roomId to message data for room messages
        });
        console.log(`Message sent to room: ${roomId}`);
      } else if (receiverId) {
        // Send private message - use Realtime DB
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
