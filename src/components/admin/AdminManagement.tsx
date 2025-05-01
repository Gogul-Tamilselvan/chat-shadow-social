
import { useState, useEffect } from "react";
import { ref, get, set, remove } from "firebase/database";
import { db, firestore } from "@/lib/firebase";
import { collection, getDocs, doc, updateDoc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Trash, UserPlus, AlertTriangle } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface AdminUser {
  id: string;
  email: string;
  displayName: string;
  role: string;
}

export function AdminManagement() {
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [emailInput, setEmailInput] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { currentUser, isSuperUser } = useAuth();

  useEffect(() => {
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    try {
      const adminsRef = ref(db, 'admins');
      const snapshot = await get(adminsRef);
      
      if (snapshot.exists()) {
        const adminData: AdminUser[] = [];
        
        // Get all admin IDs
        for (const adminId in snapshot.val()) {
          // For each admin, get user data
          const userRef = ref(db, `users/${adminId}`);
          const userSnapshot = await get(userRef);
          
          if (userSnapshot.exists()) {
            const userData = userSnapshot.val();
            adminData.push({
              id: adminId,
              email: userData.email,
              displayName: userData.displayName,
              role: 'Admin'
            });
          }
        }
        
        // Get superusers
        const superUsersRef = ref(db, 'superUsers');
        const superUsersSnapshot = await get(superUsersRef);
        
        if (superUsersSnapshot.exists()) {
          for (const superUserId in superUsersSnapshot.val()) {
            const userRef = ref(db, `users/${superUserId}`);
            const userSnapshot = await get(userRef);
            
            if (userSnapshot.exists()) {
              const userData = userSnapshot.val();
              adminData.push({
                id: superUserId,
                email: userData.email,
                displayName: userData.displayName,
                role: 'SuperUser'
              });
            }
          }
        }
        
        setAdmins(adminData);
      }
    } catch (error) {
      console.error('Error fetching admins:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load administrators",
      });
    }
  };

  const findUserByEmail = async (email: string) => {
    try {
      const usersRef = ref(db, 'users');
      const snapshot = await get(usersRef);
      
      if (snapshot.exists()) {
        const users = snapshot.val();
        
        for (const userId in users) {
          if (users[userId].email === email) {
            return { id: userId, ...users[userId] };
          }
        }
      }
      
      return null;
    } catch (error) {
      console.error('Error finding user:', error);
      return null;
    }
  };

  const handleCreateAdmin = async () => {
    if (!emailInput.trim()) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please enter a valid email",
      });
      return;
    }
    
    setLoading(true);
    try {
      const user = await findUserByEmail(emailInput);
      
      if (!user) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "User not found. The user must have an account before becoming an admin.",
        });
        return;
      }
      
      // Check if user is already an admin
      const adminRef = ref(db, `admins/${user.id}`);
      const adminSnapshot = await get(adminRef);
      
      if (adminSnapshot.exists()) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "This user is already an administrator",
        });
        return;
      }
      
      // Check if user is already a superuser
      const superUserRef = ref(db, `superUsers/${user.id}`);
      const superUserSnapshot = await get(superUserRef);
      
      if (superUserSnapshot.exists()) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "This user is already a super user",
        });
        return;
      }
      
      // Make the user an admin
      await set(adminRef, true);
      
      toast({
        title: "Success",
        description: "Admin role assigned successfully",
      });
      
      setEmailInput("");
      setIsOpen(false);
      fetchAdmins();
    } catch (error) {
      console.error('Error creating admin:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to assign admin role",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveAdmin = async (adminId: string) => {
    try {
      const adminRef = ref(db, `admins/${adminId}`);
      await remove(adminRef);
      
      toast({
        title: "Success",
        description: "Admin role removed successfully",
      });
      
      fetchAdmins();
    } catch (error) {
      console.error('Error removing admin:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to remove admin role",
      });
    }
  };

  if (!isSuperUser) {
    return (
      <div className="flex flex-col items-center justify-center p-6 text-center">
        <AlertTriangle className="h-12 w-12 text-yellow-500 mb-4" />
        <h2 className="text-xl font-bold mb-2">Access Restricted</h2>
        <p className="text-muted-foreground">
          Only super users can manage administrators.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Administrators Management</h2>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button>
              <UserPlus className="mr-2 h-4 w-4" />
              Add Admin
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Admin</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="email">User Email</Label>
                <Input
                  id="email"
                  placeholder="Enter user email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                />
                <p className="text-sm text-muted-foreground">
                  The user must already have an account in the system.
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={() => setIsOpen(false)} variant="outline">
                Cancel
              </Button>
              <Button onClick={handleCreateAdmin} disabled={loading}>
                {loading ? "Creating..." : "Create Admin"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      
      <Table>
        <TableCaption>List of system administrators and super users</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {admins.length > 0 ? (
            admins.map((admin) => (
              <TableRow key={admin.id}>
                <TableCell>{admin.displayName}</TableCell>
                <TableCell>{admin.email}</TableCell>
                <TableCell>
                  <Badge variant={admin.role === 'SuperUser' ? "destructive" : "outline"}>
                    {admin.role}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  {admin.role === 'Admin' && admin.id !== currentUser?.uid && (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive" size="icon">
                          <Trash className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Remove Admin</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to remove admin privileges from {admin.displayName}?
                            This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleRemoveAdmin(admin.id)}>
                            Remove
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={4} className="text-center h-24">
                No administrators found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
