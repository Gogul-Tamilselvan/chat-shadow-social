
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useChat, Room } from "@/contexts/ChatContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Home, Trash, CheckCircle, ShieldAlert } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { UserManagement } from "@/components/admin/UserManagement";
import { useAuth } from "@/contexts/AuthContext";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { rooms, createRoom, setRoomAsDefault, deleteRoom } = useChat();
  const { toast } = useToast();
  const { isSuperUser } = useAuth();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [roomName, setRoomName] = useState("");
  const [roomDescription, setRoomDescription] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [roomToDelete, setRoomToDelete] = useState<Room | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomName.trim()) return;
    
    setIsLoading(true);
    try {
      await createRoom(roomName, roomDescription);
      setRoomName("");
      setRoomDescription("");
      setIsDialogOpen(false);
      toast({
        title: "Room created",
        description: `${roomName} has been created successfully.`,
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to create room. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSetDefault = async (roomId: string, roomName: string) => {
    try {
      await setRoomAsDefault(roomId);
      toast({
        title: "Default room set",
        description: `${roomName} is now the default room.`,
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to set default room. Please try again.",
      });
    }
  };

  const handleDeleteRoom = async () => {
    if (!roomToDelete) return;
    
    try {
      await deleteRoom(roomToDelete.id);
      setRoomToDelete(null);
      setIsDeleteDialogOpen(false);
      toast({
        title: "Room deleted",
        description: `${roomToDelete.name} has been deleted.`,
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to delete room. Please try again.",
      });
    }
  };

  return (
    <div className="container mx-auto py-6 max-w-6xl">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage chat rooms and users</p>
        </div>
        <div className="flex gap-2">
          {isSuperUser && (
            <Button 
              variant="default" 
              onClick={() => navigate("/superadmin")} 
              className="flex items-center gap-2 bg-amber-600 hover:bg-amber-700"
            >
              <ShieldAlert className="h-4 w-4" />
              Super Admin
            </Button>
          )}
          <Button onClick={() => navigate("/")} className="flex items-center gap-2">
            <Home className="h-4 w-4" />
            Back to Chat
          </Button>
        </div>
      </div>

      <Tabs defaultValue="rooms">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="rooms">Chat Rooms</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
        </TabsList>
        
        <TabsContent value="rooms" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Chat Rooms</h2>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button>Create New Room</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Room</DialogTitle>
                  <DialogDescription>
                    Add a new chat room to your platform.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleCreateRoom}>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label htmlFor="name">Room Name</Label>
                      <Input
                        id="name"
                        placeholder="Enter room name"
                        value={roomName}
                        onChange={(e) => setRoomName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        placeholder="Enter room description"
                        value={roomDescription}
                        onChange={(e) => setRoomDescription(e.target.value)}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="submit" disabled={isLoading}>
                      {isLoading ? "Creating..." : "Create Room"}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <Card>
            <CardContent className="p-0">
              <Table>
                <TableCaption>List of all chat rooms</TableCaption>
                <TableHeader>
                  <TableRow>
                    <TableHead>Room Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Created At</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rooms.length > 0 ? (
                    rooms.map((room) => (
                      <TableRow key={room.id}>
                        <TableCell className="font-medium">{room.name}</TableCell>
                        <TableCell>{room.description}</TableCell>
                        <TableCell>
                          {format(new Date(room.createdAt), "MMM d, yyyy")}
                        </TableCell>
                        <TableCell>
                          {room.isDefault ? (
                            <span className="flex items-center gap-1 text-primary">
                              <CheckCircle className="h-4 w-4" />
                              Default
                            </span>
                          ) : (
                            "Normal"
                          )}
                        </TableCell>
                        <TableCell className="text-right space-x-2">
                          {!room.isDefault && (
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleSetDefault(room.id, room.name)}
                            >
                              Set as Default
                            </Button>
                          )}
                          <Button 
                            variant="destructive" 
                            size="icon"
                            disabled={room.isDefault} // Prevent deletion of default room
                            onClick={() => {
                              setRoomToDelete(room);
                              setIsDeleteDialogOpen(true);
                            }}
                          >
                            <Trash className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center h-24">
                        No rooms found. Create a new room to get started.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle>User Management</CardTitle>
              <CardDescription>
                Manage user profiles and information
              </CardDescription>
            </CardHeader>
            <CardContent>
              <UserManagement />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the room "{roomToDelete?.name}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteRoom}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
