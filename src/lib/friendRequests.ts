
import { db } from './firebase';
import { ref, push, set, remove, get, update } from 'firebase/database';

// Friend request status options
export enum FriendRequestStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected'
}

// Create a friend request
export const sendFriendRequest = async (
  senderId: string, 
  recipientId: string
): Promise<void> => {
  // First check if a request already exists
  const exists = await checkFriendRequestExists(senderId, recipientId);
  
  if (exists) {
    throw new Error('A friend request already exists between these users');
  }
  
  // Create the request
  const requestsRef = ref(db, `friendRequests/${recipientId}/${senderId}`);
  await set(requestsRef, {
    status: FriendRequestStatus.PENDING,
    timestamp: new Date().toISOString()
  });
};

// Check if request exists (in either direction)
export const checkFriendRequestExists = async (
  userId1: string, 
  userId2: string
): Promise<boolean> => {
  const request1Ref = ref(db, `friendRequests/${userId1}/${userId2}`);
  const request2Ref = ref(db, `friendRequests/${userId2}/${userId1}`);
  
  const request1Snapshot = await get(request1Ref);
  const request2Snapshot = await get(request2Ref);
  
  return request1Snapshot.exists() || request2Snapshot.exists();
};

// Check if users are friends
export const checkAreFriends = async (
  userId1: string, 
  userId2: string
): Promise<boolean> => {
  const friends1Ref = ref(db, `friends/${userId1}/${userId2}`);
  const snapshot = await get(friends1Ref);
  return snapshot.exists();
};

// Respond to a friend request
export const respondToFriendRequest = async (
  senderId: string, 
  recipientId: string, 
  accept: boolean
): Promise<void> => {
  // Update the request
  const requestRef = ref(db, `friendRequests/${recipientId}/${senderId}`);
  
  if (accept) {
    // Accept the request
    await update(requestRef, {
      status: FriendRequestStatus.ACCEPTED
    });
    
    // Add to friends list for both users
    const friend1Ref = ref(db, `friends/${recipientId}/${senderId}`);
    const friend2Ref = ref(db, `friends/${senderId}/${recipientId}`);
    
    await set(friend1Ref, {
      timestamp: new Date().toISOString()
    });
    
    await set(friend2Ref, {
      timestamp: new Date().toISOString()
    });
  } else {
    // Reject the request
    await update(requestRef, {
      status: FriendRequestStatus.REJECTED
    });
  }
};

// Get all pending friend requests for a user
export const getPendingFriendRequests = async (userId: string) => {
  const requestsRef = ref(db, `friendRequests/${userId}`);
  const snapshot = await get(requestsRef);
  
  if (!snapshot.exists()) {
    return [];
  }
  
  const requests: any[] = [];
  const val = snapshot.val();
  
  for (const senderId in val) {
    if (val[senderId].status === FriendRequestStatus.PENDING) {
      requests.push({
        senderId,
        ...val[senderId]
      });
    }
  }
  
  return requests;
};

// Get all friends for a user
export const getFriendsList = async (userId: string) => {
  const friendsRef = ref(db, `friends/${userId}`);
  const snapshot = await get(friendsRef);
  
  if (!snapshot.exists()) {
    return [];
  }
  
  return Object.keys(snapshot.val());
};

// Remove a friend
export const removeFriend = async (
  userId1: string, 
  userId2: string
): Promise<void> => {
  const friend1Ref = ref(db, `friends/${userId1}/${userId2}`);
  const friend2Ref = ref(db, `friends/${userId2}/${userId1}`);
  
  await remove(friend1Ref);
  await remove(friend2Ref);
};
