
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
import { auth, firestore, googleProvider, signInWithPopup } from "@/lib/firebase";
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

    const unsubscribe = onSnapshot(doc(firestore, `users/${currentUser.id}`), (doc) => {
      const userData = doc.data();
      setIsAdmin(userData?.isAdmin || false);
      setIsSuperUser(userData?.isSuperUser || false);
    });

    return () => unsubscribe();
  }, [currentUser]);

  // Set online status
  useEffect(() => {
    if (!currentUser) return;

    const userRef = doc(firestore, `users/${currentUser.id}`);
    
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
      const userData: Omit<User, 'id'> = {
        email: result.user.email || "",
        displayName: username,
        photoURL: result.user.photoURL || "",
        online: true,
        lastSeen: new Date().toISOString(),
        isAdmin: false,
        isSuperUser: false, // Default to not a superuser
      };

      await setDoc(doc(firestore, `users/${result.user.uid}`), userData);

      toast({
        title: "Account created successfully",
        description: `Welcome, ${username}!`,
      });
      
      // Return a properly formatted User object
      const newUser: User = {
        id: result.user.uid,
        ...userData
      };
      
      return newUser;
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
      
      // Fetch user data from firestore
      const userDoc = await getDoc(doc(firestore, `users/${result.user.uid}`));
      
      if (userDoc.exists()) {
        // Update online status and last seen
        await updateDoc(doc(firestore, `users/${result.user.uid}`), {
          online: true,
          lastSeen: serverTimestamp()
        });
        
        const userData = userDoc.data() as Omit<User, 'id'>;
        
        // Return a properly formatted User object
        const user: User = {
          id: result.user.uid,
          ...userData,
          isSuperUser: userData.isSuperUser || false // Ensure isSuperUser is defined
        };
        
        toast({
          title: "Login successful",
          description: `Welcome back, ${user.displayName || "User"}!`,
        });
        
        return user;
      } else {
        toast({
          variant: "destructive",
          title: "Login failed",
          description: "User data not found",
        });
        return null;
      }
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
      
      // Check if user exists in firestore
      const userDocRef = doc(firestore, `users/${result.user.uid}`);
      const userDoc = await getDoc(userDocRef);
      
      const userData: Omit<User, 'id'> = {
        email: result.user.email || "",
        displayName: result.user.displayName || "",
        photoURL: result.user.photoURL || "",
        online: true,
        lastSeen: new Date().toISOString(),
        isAdmin: false,
        isSuperUser: false // Default to not a superuser
      };
      
      // Create or update user document
      if (!userDoc.exists()) {
        await setDoc(userDocRef, userData);
      } else {
        await updateDoc(userDocRef, {
          online: true,
          lastSeen: serverTimestamp()
        });
      }
      
      // Return a properly formatted User object
      const user: User = {
        id: result.user.uid,
        ...userData,
        isSuperUser: userDoc.exists() ? userDoc.data().isSuperUser || false : false
      };
      
      toast({
        title: "Google login successful",
        description: `Welcome, ${user.displayName || "User"}!`,
      });
      
      return user;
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
        await updateDoc(doc(firestore, `users/${currentUser.id}`), {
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

  // Listen to auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userDocRef = doc(firestore, `users/${firebaseUser.uid}`);
        const userDoc = await getDoc(userDocRef);
        
        if (userDoc.exists()) {
          const userData = userDoc.data();
          const user: User = {
            id: firebaseUser.uid,
            displayName: userData.displayName || firebaseUser.displayName || "",
            email: userData.email || firebaseUser.email || "",
            photoURL: userData.photoURL || firebaseUser.photoURL || "",
            online: true,
            lastSeen: userData.lastSeen || new Date().toISOString(),
            isAdmin: userData.isAdmin || false,
            isSuperUser: userData.isSuperUser || false,
            age: userData.age,
            about: userData.about,
            gender: userData.gender,
          };
          setCurrentUser(user);
          setIsAdmin(userData.isAdmin || false);
          setIsSuperUser(userData.isSuperUser || false);
        } else {
          // Create user document if it doesn't exist
          const userData: Omit<User, 'id'> = {
            email: firebaseUser.email || "",
            displayName: firebaseUser.displayName || "",
            photoURL: firebaseUser.photoURL || "",
            online: true,
            lastSeen: new Date().toISOString(),
            isAdmin: false,
            isSuperUser: false, // Default to not a superuser
          };
          
          await setDoc(userDocRef, userData);
          
          const user: User = {
            id: firebaseUser.uid,
            ...userData
          };
          
          setCurrentUser(user);
        }
      } else {
        setCurrentUser(null);
      }
      
      setIsLoading(false);
    });
    
    return () => unsubscribe();
  }, []);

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
