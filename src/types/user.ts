
export interface User {
  id: string;
  uid?: string; // Adding uid as an optional property for compatibility
  displayName: string;
  email: string;
  photoURL: string;
  age?: number;
  about?: string;
  gender?: string;
  online: boolean;
  lastSeen: string;
  isAdmin?: boolean;
  isSuperUser?: boolean; // Adding superuser flag
  friends?: { [userId: string]: boolean }; // Object of friend IDs
  friendRequests?: { 
    [userId: string]: {
      status: 'pending' | 'accepted' | 'rejected';
      timestamp: string;
    }
  };
}
