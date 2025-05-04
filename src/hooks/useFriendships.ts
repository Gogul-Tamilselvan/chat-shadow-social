
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { User } from "@/types/user";
import { 
  checkFriendRequestExists, 
  getFriendsList, 
  sendFriendRequest 
} from "@/lib/friendRequests";
import { toast } from "@/components/ui/sonner";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { firestore } from "@/lib/firebase";

export function useFriendships(users: User[]) {
  const [friendsList, setFriendsList] = useState<string[]>([]);
  const [pendingRequests, setPendingRequests] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const { currentUser } = useAuth();
  
  useEffect(() => {
    if (!currentUser) return;
    
    // Load friends list from Firestore
    const friendsQuery = query(
      collection(firestore, "friendships"),
      where("userId", "==", currentUser.id)
    );
    
    const unsubscribe = onSnapshot(friendsQuery, (snapshot) => {
      const friends: string[] = [];
      
      snapshot.forEach((doc) => {
        const data = doc.data();
        if (data.friendId) {
          friends.push(data.friendId);
        }
      });
      
      setFriendsList(friends);
    }, (error) => {
      console.error("Error loading friends:", error);
    });
    
    return () => unsubscribe();
  }, [currentUser]);
  
  useEffect(() => {
    if (!currentUser) return;
    
    // Load pending requests from Firestore
    const pendingRequestsQuery = query(
      collection(firestore, "friendRequests"),
      where("senderId", "==", currentUser.id),
      where("status", "==", "pending")
    );
    
    const unsubscribe = onSnapshot(pendingRequestsQuery, (snapshot) => {
      const pending: string[] = [];
      
      snapshot.forEach((doc) => {
        const data = doc.data();
        if (data.recipientId) {
          pending.push(data.recipientId);
        }
      });
      
      setPendingRequests(pending);
    }, (error) => {
      console.error("Error loading pending requests:", error);
    });
    
    return () => unsubscribe();
  }, [currentUser]);

  const handleSendFriendRequest = async (userId: string) => {
    if (!currentUser) return;
    
    setLoading(true);
    try {
      await sendFriendRequest(currentUser.id, userId);
      setPendingRequests([...pendingRequests, userId]);
      
      toast.success("Friend request sent", {
        description: "They'll need to accept your request before you can chat"
      });
    } catch (error: any) {
      toast.error("Error", {
        description: error.message || "Failed to send friend request"
      });
    } finally {
      setLoading(false);
    }
  };

  return {
    friendsList,
    pendingRequests,
    loading,
    handleSendFriendRequest
  };
}
