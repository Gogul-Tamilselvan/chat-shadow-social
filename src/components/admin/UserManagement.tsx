
import { useState, useEffect } from "react";
import { ref, get, update } from "firebase/database";
import { getDownloadURL, ref as storageRef, uploadBytes } from "firebase/storage";
import { db, storage } from "@/lib/firebase";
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
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const usersRef = ref(db, 'users');
      const snapshot = await get(usersRef);
      if (snapshot.exists()) {
        const usersData = Object.entries(snapshot.val()).map(([id, data]: [string, any]) => ({
          id,
          ...data
        }));
        setUsers(usersData);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load users",
      });
    }
  };

  const handleProfilePicChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedUser || !e.target.files || !e.target.files[0]) return;
    
    setLoading(true);
    try {
      const file = e.target.files[0];
      const imageRef = storageRef(storage, `profilePics/${selectedUser.id}`);
      await uploadBytes(imageRef, file);
      const photoURL = await getDownloadURL(imageRef);
      
      await update(ref(db, `users/${selectedUser.id}`), {
        photoURL
      });
      
      setSelectedUser(prev => prev ? { ...prev, photoURL } : null);
      await fetchUsers();
      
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
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    setLoading(true);
    try {
      await update(ref(db, `users/${selectedUser.id}`), {
        displayName: selectedUser.displayName,
        age: selectedUser.age,
        about: selectedUser.about,
        gender: selectedUser.gender,
      });

      await fetchUsers();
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
