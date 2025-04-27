
import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { 
  User,
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile
} from "firebase/auth";
import { ref, set, onValue, onDisconnect, get } from "firebase/database";
import { auth, db, googleProvider } from "@/lib/firebase";
import { useToast } from "@/components/ui/use-toast";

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

    const adminRef = ref(db, `admins/${currentUser.uid}`);
    const unsubscribeAdmin = onValue(adminRef, (snapshot) => {
      setIsAdmin(snapshot.exists());
    });

    const superUserRef = ref(db, `superUsers/${currentUser.uid}`);
    const unsubscribeSuperUser = onValue(superUserRef, (snapshot) => {
      setIsSuperUser(snapshot.exists());
    });

    return () => {
      unsubscribeAdmin();
      unsubscribeSuperUser();
    };
  }, [currentUser]);

  // Set online status
  useEffect(() => {
    if (!currentUser) return;

    const userStatusRef = ref(db, `users/${currentUser.uid}/online`);
    set(userStatusRef, true);

    // Set user to offline when they disconnect
    const connectedRef = ref(db, ".info/connected");
    const unsubscribe = onValue(connectedRef, (snapshot) => {
      if (snapshot.val() === true) {
        // User is online
        const userRef = ref(db, `users/${currentUser.uid}`);
        set(userRef, {
          email: currentUser.email,
          displayName: currentUser.displayName,
          photoURL: currentUser.photoURL,
          online: true,
          lastSeen: new Date().toISOString()
        });

        // When user disconnects, update the lastSeen timestamp
        onDisconnect(userStatusRef).set(false);
      }
    });

    return () => unsubscribe();
  }, [currentUser]);

  // Auth state listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setIsLoading(false);
    });
    
    return () => unsubscribe();
  }, []);

  // Signup function
  const signup = async (email: string, password: string, username: string) => {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(result.user, { displayName: username });

      // Save user information to database
      await set(ref(db, `users/${result.user.uid}`), {
        email: result.user.email,
        displayName: username,
        photoURL: result.user.photoURL,
        online: true,
        lastSeen: new Date().toISOString()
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
      await set(ref(db, `users/${result.user.uid}`), {
        email: result.user.email,
        displayName: result.user.displayName,
        photoURL: result.user.photoURL,
        online: true,
        lastSeen: new Date().toISOString()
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
        await set(ref(db, `users/${currentUser.uid}/online`), false);
        await set(ref(db, `users/${currentUser.uid}/lastSeen`), new Date().toISOString());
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
