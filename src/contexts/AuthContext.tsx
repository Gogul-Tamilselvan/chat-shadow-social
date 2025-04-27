import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { 
  User as FirebaseUser,
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  updateProfile
} from "firebase/auth";
import { 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  onSnapshot,
  serverTimestamp 
} from "firebase/firestore";
import { auth, firestore, googleProvider } from "@/lib/firebase";
import { useToast } from "@/components/ui/use-toast";
import { User } from "@/types/user";

interface AuthContextType {
  currentUser: User | null;
  isAdmin: boolean;
  isSuperUser: boolean;
  isLoading: boolean;
  signup: (email: string, password: string, username: string) => Promise<User | null>;
  login: (email: string, password: string) => Promise<User | null>;
  googleSignIn: () => Promise<User | null>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [isSuperUser, setIsSuperUser] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const { toast } = useToast();

  // Check if user is admin or superuser
  useEffect(() => {
    if (!currentUser) {
      setIsAdmin(false);
      setIsSuperUser(false);
      return;
    }

    const unsubscribe = onSnapshot(doc(firestore, `users/${currentUser.uid}`), (doc) => {
      const userData = doc.data();
      setIsAdmin(userData?.isAdmin || false);
      setIsSuperUser(userData?.isSuperUser || false);
    });

    return () => unsubscribe();
  }, [currentUser]);

  // Set online status
  useEffect(() => {
    if (!currentUser) return;

    const userRef = doc(firestore, `users/${currentUser.uid}`);
    
    // Set user to online
    updateDoc(userRef, {
      online: true,
      lastSeen: serverTimestamp()
    });

    // Set user to offline when they disconnect
    const unsubscribe = () => {
      updateDoc(userRef, {
        online: false,
        lastSeen: serverTimestamp()
      });
    };

    window.addEventListener('beforeunload', unsubscribe);
    
    return () => {
      window.removeEventListener('beforeunload', unsubscribe);
      unsubscribe();
    };
  }, [currentUser]);

  // Signup function
  const signup = async (email: string, password: string, username: string) => {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(result.user, { displayName: username });

      // Create user document in Firestore
      await setDoc(doc(firestore, `users/${result.user.uid}`), {
        email: result.user.email,
        displayName: username,
        photoURL: result.user.photoURL,
        online: true,
        lastSeen: serverTimestamp(),
        isAdmin: false,
        isSuperUser: false
      });

      toast({
        title: "Account created successfully",
        description: `Welcome, ${username}!`,
      });
      
      return result.user;
    } catch (error: any) {
      console.error("Signup error:", error);
      toast({
        variant: "destructive",
        title: "Error creating account",
        description: error.message,
      });
      return null;
    }
  };

  // Login function
  const login = async (email: string, password: string) => {
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      
      // Update online status and last seen
      await updateDoc(doc(firestore, `users/${result.user.uid}`), {
        online: true,
        lastSeen: serverTimestamp()
      });

      toast({
        title: "Login successful",
        description: `Welcome back, ${result.user.displayName || "User"}!`,
      });
      return result.user;
    } catch (error: any) {
      console.error("Login error:", error);
      toast({
        variant: "destructive",
        title: "Login failed",
        description: error.message,
      });
      return null;
    }
  };

  // Google sign in
  const googleSignIn = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      
      // Check if user exists, if not create profile
      await setDoc(doc(firestore, `users/${result.user.uid}`), {
        email: result.user.email,
        displayName: result.user.displayName,
        photoURL: result.user.photoURL,
        online: true,
        lastSeen: serverTimestamp(),
        isAdmin: false,
        isSuperUser: false
      });
      
      toast({
        title: "Google login successful",
        description: `Welcome, ${result.user.displayName || "User"}!`,
      });
      return result.user;
    } catch (error: any) {
      console.error("Google sign in error:", error);
      toast({
        variant: "destructive",
        title: "Google login failed",
        description: error.message,
      });
      return null;
    }
  };

  // Logout function
  const logout = async () => {
    try {
      if (currentUser) {
        // Update online status before signing out
        await updateDoc(doc(firestore, `users/${currentUser.uid}`), {
          online: false,
          lastSeen: serverTimestamp()
        });
      }
      await signOut(auth);
      toast({
        title: "Logged out",
        description: "You've been successfully logged out.",
      });
    } catch (error: any) {
      console.error("Logout error:", error);
      toast({
        variant: "destructive",
        title: "Logout failed",
        description: error.message,
      });
    }
  };

  const value: AuthContextType = {
    currentUser,
    isAdmin,
    isSuperUser,
    isLoading,
    signup,
    login,
    googleSignIn,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {!isLoading && children}
    </AuthContext.Provider>
  );
};
