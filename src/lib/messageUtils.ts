
import { firestore, db } from "@/lib/firebase";
import { doc, deleteDoc, query, collection, where, getDocs, Timestamp } from "firebase/firestore";
import { ref, remove, query as rtdbQuery, orderByChild, get } from "firebase/database";

/**
 * Delete messages older than the specified hours
 * @param hours Number of hours after which messages should be deleted
 */
export const deleteOldMessages = async (hours: number = 1) => {
  try {
    const expirationTime = new Date();
    expirationTime.setHours(expirationTime.getHours() - hours);
    
    console.log(`Deleting messages older than ${expirationTime.toISOString()}`);
    
    // Delete from Firestore messages
    const firestoreQuery = query(
      collection(firestore, "messages"),
      where("timestamp", "<", Timestamp.fromDate(expirationTime))
    );
    
    const firestoreSnapshot = await getDocs(firestoreQuery);
    const deletePromises: Promise<void>[] = [];
    
    firestoreSnapshot.forEach((docSnapshot) => {
      deletePromises.push(deleteDoc(doc(firestore, "messages", docSnapshot.id)));
    });
    
    // Delete from Realtime Database room messages
    const roomsRef = ref(db, "messages/rooms");
    const roomsSnapshot = await get(roomsRef);
    
    if (roomsSnapshot.exists()) {
      const rooms = roomsSnapshot.val();
      
      for (const roomId in rooms) {
        const roomMessages = rooms[roomId];
        
        for (const messageId in roomMessages) {
          const message = roomMessages[messageId];
          if (message.timestamp && new Date(message.timestamp) < expirationTime) {
            deletePromises.push(remove(ref(db, `messages/rooms/${roomId}/${messageId}`)));
          }
        }
      }
    }
    
    // Delete from Realtime Database private messages
    const privateMessagesRef = ref(db, "messages/private");
    const privateSnapshot = await get(privateMessagesRef);
    
    if (privateSnapshot.exists()) {
      const users = privateSnapshot.val();
      
      for (const userId in users) {
        const userChats = users[userId];
        
        for (const chatPartnerId in userChats) {
          const messages = userChats[chatPartnerId];
          
          for (const messageId in messages) {
            const message = messages[messageId];
            if (message.timestamp && new Date(message.timestamp) < expirationTime) {
              deletePromises.push(remove(ref(db, `messages/private/${userId}/${chatPartnerId}/${messageId}`)));
            }
          }
        }
      }
    }
    
    await Promise.all(deletePromises);
    console.log(`Deleted ${deletePromises.length} old messages`);
    
    return deletePromises.length;
  } catch (error) {
    console.error("Error deleting old messages:", error);
    throw error;
  }
};
