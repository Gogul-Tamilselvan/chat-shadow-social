
import { useState, useEffect } from "react";
import { collection, query, onSnapshot, doc, updateDoc } from "firebase/firestore";
import { firestore } from "@/lib/firebase";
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

  // Add the missing handleProfilePicChange function
  const handleProfilePicChange = async (userId: string, photoURL: string) => {
    try {
      await updateDoc(doc(firestore, `users/${userId}`), {
        photoURL
      });
      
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
