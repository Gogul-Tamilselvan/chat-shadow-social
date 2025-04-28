import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { doc, updateDoc } from "firebase/firestore";
import { firestore, storage } from "@/lib/firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function ProfileSetupModal() {
  const { currentUser } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    displayName: "",
    age: "",
    gender: "",
    about: "",
  });
  const [profilePic, setProfilePic] = useState<File | null>(null);
  const [profilePicPreview, setProfilePicPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  // Check if profile is incomplete
  useEffect(() => {
    if (currentUser) {
      // Pre-fill with existing data
      setFormData({
        displayName: currentUser.displayName || "",
        age: currentUser.age?.toString() || "",
        gender: currentUser.gender || "",
        about: currentUser.about || "",
      });
      
      // Check if required fields are missing - only check once when the component mounts
      const isProfileIncomplete = 
        !currentUser.age || 
        !currentUser.gender || 
        !currentUser.about;
      
      setIsOpen(isProfileIncomplete);
    }
  }, [currentUser?.id]); // Only re-run when user ID changes (i.e., on login)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    
    const file = e.target.files[0];
    setProfilePic(file);
    setProfilePicPreview(URL.createObjectURL(file));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    
    setLoading(true);
    try {
      // Create update object
      const updates: Record<string, any> = {
        displayName: formData.displayName,
        age: formData.age ? parseInt(formData.age) : null,
        gender: formData.gender,
        about: formData.about
      };
      
      // Upload profile pic if changed
      if (profilePic) {
        const storageRef = ref(storage, `profile_pictures/${currentUser.id}`);
        await uploadBytes(storageRef, profilePic);
        const photoURL = await getDownloadURL(storageRef);
        updates.photoURL = photoURL;
      }
      
      // Update firestore
      await updateDoc(doc(firestore, `users/${currentUser.id}`), updates);
      
      toast({
        title: "Profile updated",
        description: "Your profile information has been saved"
      });
      
      setIsOpen(false);
    } catch (error) {
      console.error("Error updating profile:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update profile"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogTitle>Complete Your Profile</DialogTitle>
        <DialogDescription>
          Please provide the following information to complete your profile.
        </DialogDescription>
        
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label>Profile Picture</Label>
            <div className="flex items-center space-x-4">
              <Avatar className="h-16 w-16">
                {profilePicPreview ? (
                  <AvatarImage src={profilePicPreview} />
                ) : (
                  <AvatarImage src={currentUser?.photoURL || ""} />
                )}
                <AvatarFallback>{formData.displayName?.[0]}</AvatarFallback>
              </Avatar>
              <Input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="displayName">Name</Label>
            <Input
              id="displayName"
              name="displayName"
              value={formData.displayName}
              onChange={handleInputChange}
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="age">Age</Label>
            <Input
              id="age"
              name="age"
              type="number"
              value={formData.age}
              onChange={handleInputChange}
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="gender">Gender</Label>
            <Select
              value={formData.gender}
              onValueChange={(value) => handleSelectChange("gender", value)}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Select gender" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="female">Female</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="about">About</Label>
            <Textarea
              id="about"
              name="about"
              value={formData.about}
              onChange={handleInputChange}
              placeholder="Tell us a bit about yourself"
              required
            />
          </div>
          
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Saving..." : "Save Profile"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
