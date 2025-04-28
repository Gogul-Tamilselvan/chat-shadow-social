
import { useState, useEffect, ChangeEvent } from "react";
import { collection, query, onSnapshot, doc, updateDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { firestore, storage } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { UserCard } from "./UserCard";
import { UserEditForm } from "./UserEditForm";
import { User } from "@/types/user";

export function UserManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const q = query(collection(firestore, 'users'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const usersData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as User[];
      setUsers(usersData);
    });

    return () => unsubscribe();
  }, []);

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    setLoading(true);
    try {
      await updateDoc(doc(firestore, `users/${selectedUser.id}`), {
        displayName: selectedUser.displayName,
        age: selectedUser.age,
        about: selectedUser.about,
        gender: selectedUser.gender,
      });

      setIsOpen(false);
      
      toast({
        title: "Success",
        description: "User information updated successfully",
      });
    } catch (error) {
      console.error('Error updating user:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update user information",
      });
    } finally {
      setLoading(false);
    }
  };

  // Update handleProfilePicChange to accept a file input event
  const handleProfilePicChange = async (e: ChangeEvent<HTMLInputElement>) => {
    if (!selectedUser || !e.target.files || e.target.files.length === 0) return;
    
    const file = e.target.files[0];
    try {
      // Upload file to Firebase Storage
      const storageRef = ref(storage, `profile_pictures/${selectedUser.id}`);
      await uploadBytes(storageRef, file);
      
      // Get the download URL
      const photoURL = await getDownloadURL(storageRef);
      
      // Update user document with new photo URL
      await updateDoc(doc(firestore, `users/${selectedUser.id}`), {
        photoURL
      });
      
      // Update the selected user state
      setSelectedUser(prev => prev ? {...prev, photoURL} : null);
      
      toast({
        title: "Success",
        description: "Profile picture updated successfully",
      });
    } catch (error) {
      console.error('Error updating profile picture:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update profile picture",
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {users.map((user) => (
          <UserCard
            key={user.id}
            user={user}
            onEdit={(user) => {
              setSelectedUser(user);
              setIsOpen(true);
            }}
          />
        ))}
      </div>

      <Dialog 
        open={isOpen} 
        onOpenChange={(open) => {
          setIsOpen(open);
          if (!open) setSelectedUser(null);
        }}
      >
        <DialogContent className="sm:max-w-[425px]">
          <UserEditForm
            user={selectedUser}
            loading={loading}
            onSubmit={handleUpdateUser}
            onProfilePicChange={handleProfilePicChange}
            onUserChange={(updates) => 
              setSelectedUser(prev => prev ? { ...prev, ...updates } : null)
            }
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
