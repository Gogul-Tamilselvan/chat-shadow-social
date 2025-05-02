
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
    
    // Delete from Realtime Database messages
    const rtdbMessagesRef = ref(db, "messages");
    const rtdbSnapshot = await get(rtdbMessagesRef);
    
    if (rtdbSnapshot.exists()) {
      const messagesData = rtdbSnapshot.val();
      for (const messageId in messagesData) {
        const messageTimestamp = messagesData[messageId].timestamp;
        
        if (messageTimestamp) {
          const messageDate = new Date(messageTimestamp);
          if (messageDate < expirationTime) {
            deletePromises.push(remove(ref(db, `messages/${messageId}`)));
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
