
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { getPendingFriendRequests, respondToFriendRequest } from '@/lib/friendRequests';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Check, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { onValue, ref, get } from 'firebase/database';
import { db } from '@/lib/firebase';
import { User } from '@/types/user';

interface FriendRequest {
  senderId: string;
  timestamp: string;
  senderDetails?: User;
}

export function FriendRequests() {
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const { currentUser } = useAuth();
  const { toast } = useToast();
  
  useEffect(() => {
    if (!currentUser) return;
    
    // Listen for real-time updates to friend requests
    const requestsRef = ref(db, `friendRequests/${currentUser.id}`);
    const unsubscribe = onValue(requestsRef, async (snapshot) => {
      if (!snapshot.exists()) {
        setRequests([]);
        return;
      }
      
      const val = snapshot.val();
      const pendingRequests: FriendRequest[] = [];
      
      for (const senderId in val) {
        if (val[senderId].status === 'pending') {
          // Get the sender's user details
          const userRef = ref(db, `users/${senderId}`);
          const userSnapshot = await get(userRef);
          
          pendingRequests.push({
            senderId,
            timestamp: val[senderId].timestamp,
            senderDetails: userSnapshot.exists() ? {
              id: senderId,
              ...userSnapshot.val()
            } : undefined
          });
        }
      }
      
      setRequests(pendingRequests);
    });
    
    return () => unsubscribe();
  }, [currentUser]);
  
  const handleResponse = async (senderId: string, accept: boolean) => {
    if (!currentUser) return;
    
    setLoading(true);
    try {
      await respondToFriendRequest(senderId, currentUser.id, accept);
      
      toast({
        title: accept ? "Friend request accepted" : "Friend request declined",
        description: accept 
          ? "You can now chat with this user" 
          : "The friend request has been declined"
      });
    } catch (error) {
      console.error('Error responding to friend request:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to process the friend request"
      });
    } finally {
      setLoading(false);
    }
  };
  
  if (requests.length === 0) {
    return null;
  }
  
  return (
    <div className="p-4 border rounded-lg space-y-4">
      <h3 className="font-medium">Friend Requests</h3>
      <div className="space-y-2">
        {requests.map((request) => (
          <div key={request.senderId} className="flex items-center justify-between gap-2 p-2 bg-muted/50 rounded">
            <div className="flex items-center gap-2">
              <Avatar className="h-8 w-8">
                {request.senderDetails?.photoURL && (
                  <AvatarImage src={request.senderDetails.photoURL} />
                )}
                <AvatarFallback>
                  {request.senderDetails?.displayName?.[0] || '?'}
                </AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium">
                {request.senderDetails?.displayName || 'Unknown User'}
              </span>
            </div>
            
            <div className="flex gap-1">
              <Button 
                size="sm" 
                variant="outline" 
                className="h-7 w-7 p-0"
                disabled={loading}
                onClick={() => handleResponse(request.senderId, true)}
              >
                <Check className="h-4 w-4" />
              </Button>
              <Button 
                size="sm" 
                variant="outline" 
                className="h-7 w-7 p-0"
                disabled={loading}
                onClick={() => handleResponse(request.senderId, false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
