
import { db, firestore } from './firebase';
import { ref, push, set, remove, get } from 'firebase/database';
import { 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  updateDoc, 
  Timestamp 
} from 'firebase/firestore';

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
  
  // Create the request in Firestore
  const requestId = `${senderId}_${recipientId}`;
  await setDoc(doc(firestore, 'friendRequests', requestId), {
    senderId,
    recipientId,
    status: FriendRequestStatus.PENDING,
    timestamp: Timestamp.now()
  });
};

// Check if request exists (in either direction)
export const checkFriendRequestExists = async (
  userId1: string, 
  userId2: string
): Promise<boolean> => {
  const requestId1 = `${userId1}_${userId2}`;
  const requestId2 = `${userId2}_${userId1}`;
  
  const request1Doc = await getDoc(doc(firestore, 'friendRequests', requestId1));
  const request2Doc = await getDoc(doc(firestore, 'friendRequests', requestId2));
  
  return request1Doc.exists() || request2Doc.exists();
};

// Check if users are friends
export const checkAreFriends = async (
  userId1: string, 
  userId2: string
): Promise<boolean> => {
  const friendshipId = `${userId1}_${userId2}`;
  const friendshipDoc = await getDoc(doc(firestore, 'friendships', friendshipId));
  return friendshipDoc.exists();
};

// Respond to a friend request
export const respondToFriendRequest = async (
  senderId: string, 
  recipientId: string, 
  accept: boolean
): Promise<void> => {
  // Update the request in Firestore
  const requestId = `${senderId}_${recipientId}`;
  const requestRef = doc(firestore, 'friendRequests', requestId);
  
  if (accept) {
    // Accept the request
    await updateDoc(requestRef, {
      status: FriendRequestStatus.ACCEPTED,
      updatedAt: Timestamp.now()
    });
    
    // Add to friends list for both users
    const friendship1Id = `${recipientId}_${senderId}`;
    const friendship2Id = `${senderId}_${recipientId}`;
    
    await setDoc(doc(firestore, 'friendships', friendship1Id), {
      userId: recipientId,
      friendId: senderId,
      timestamp: Timestamp.now()
    });
    
    await setDoc(doc(firestore, 'friendships', friendship2Id), {
      userId: senderId,
      friendId: recipientId,
      timestamp: Timestamp.now()
    });
  } else {
    // Reject the request
    await updateDoc(requestRef, {
      status: FriendRequestStatus.REJECTED,
      updatedAt: Timestamp.now()
    });
  }
};

// Get all pending friend requests for a user
export const getPendingFriendRequests = async (userId: string) => {
  const friendRequestsCollection = collection(firestore, 'friendRequests');
  const q = query(
    friendRequestsCollection, 
    where('recipientId', '==', userId),
    where('status', '==', FriendRequestStatus.PENDING)
  );
  
  const snapshot = await getDocs(q);
  const requests: any[] = [];
  
  snapshot.forEach(doc => {
    const data = doc.data();
    requests.push({
      id: doc.id,
      senderId: data.senderId,
      timestamp: data.timestamp,
      status: data.status
    });
  });
  
  return requests;
};

// Get all friends for a user
export const getFriendsList = async (userId: string) => {
  const friendshipsCollection = collection(firestore, 'friendships');
  const q = query(
    friendshipsCollection, 
    where('userId', '==', userId)
  );
  
  const snapshot = await getDocs(q);
  const friends: string[] = [];
  
  snapshot.forEach(doc => {
    const data = doc.data();
    friends.push(data.friendId);
  });
  
  return friends;
};

// Remove a friend
export const removeFriend = async (
  userId1: string, 
  userId2: string
): Promise<void> => {
  const friendship1Id = `${userId1}_${userId2}`;
  const friendship2Id = `${userId2}_${userId1}`;
  
  await deleteDoc(doc(firestore, 'friendships', friendship1Id));
  await deleteDoc(doc(firestore, 'friendships', friendship2Id));
};
