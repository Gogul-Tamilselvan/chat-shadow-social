
export interface User {
  id: string;
  displayName: string;
  email: string;
  photoURL: string;
  age?: number;
  about?: string;
  gender?: string;
  online: boolean;
  lastSeen: string;
  isAdmin?: boolean;
}
