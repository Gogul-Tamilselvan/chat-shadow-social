
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { User } from "@/types/user";
import { 
  checkFriendRequestExists, 
  getFriendsList, 
  sendFriendRequest 
} from "@/lib/friendRequests";
import { useToast } from "@/hooks/use-toast";

export function useFriendships(users: User[]) {
  const [friendsList, setFriendsList] = useState<string[]>([]);
  const [pendingRequests, setPendingRequests] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const { currentUser } = useAuth();
  const { toast } = useToast();
  
  useEffect(() => {
    if (!currentUser) return;
    
    // Load friends list and pending requests
    const loadFriendData = async () => {
      try {
        const friends = await getFriendsList(currentUser.id);
        setFriendsList(friends);
        
        // Get pending requests (sent by current user)
        const allUsers = users.map(user => user.id);
        const pendingReqs: string[] = [];
        
        for (const userId of allUsers) {
          if (userId !== currentUser.id) {
            const exists = await checkFriendRequestExists(currentUser.id, userId);
            if (exists) {
              pendingReqs.push(userId);
            }
          }
        }
        
        setPendingRequests(pendingReqs);
      } catch (error) {
        console.error("Error loading friend data", error);
      }
    };
    
    loadFriendData();
  }, [currentUser, users]);

  const handleSendFriendRequest = async (userId: string) => {
    if (!currentUser) return;
    
    setLoading(true);
    try {
      await sendFriendRequest(currentUser.id, userId);
      setPendingRequests([...pendingRequests, userId]);
      
      toast({
        title: "Friend request sent",
        description: "They'll need to accept your request before you can chat"
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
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
