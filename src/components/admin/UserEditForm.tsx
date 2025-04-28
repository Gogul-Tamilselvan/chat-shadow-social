
import { User } from "@/types/user";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface UserEditFormProps {
  user: User | null;
  loading: boolean;
  onSubmit: (e: React.FormEvent) => Promise<void>;
  onProfilePicChange: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
  onUserChange: (updates: Partial<User>) => void;
}

export function UserEditForm({ 
  user, 
  loading, 
  onSubmit, 
  onProfilePicChange, 
  onUserChange 
}: UserEditFormProps) {
  if (!user) return null;

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <h2 className="text-lg font-semibold mb-4">Edit Profile Information</h2>
      
      <div className="space-y-2">
        <Label>Profile Picture</Label>
        <div className="flex items-center space-x-4">
          <Avatar className="h-16 w-16">
            <AvatarImage src={user.photoURL} />
            <AvatarFallback>{user.displayName?.[0]}</AvatarFallback>
          </Avatar>
          <Input
            type="file"
            accept="image/*"
            onChange={onProfilePicChange}
          />
        </div>
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="name" className="required">Name</Label>
        <Input
          id="name"
          value={user.displayName || ''}
          onChange={(e) => onUserChange({ displayName: e.target.value })}
          required
        />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="age" className="required">Age</Label>
        <Input
          id="age"
          type="number"
          value={user.age || ''}
          onChange={(e) => onUserChange({ age: parseInt(e.target.value) })}
          required
        />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="gender" className="required">Gender</Label>
        <Select
          value={user.gender}
          onValueChange={(value) => onUserChange({ gender: value })}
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
        <Label htmlFor="about" className="required">About</Label>
        <Textarea
          id="about"
          value={user.about || ''}
          onChange={(e) => onUserChange({ about: e.target.value })}
          placeholder="Tell us a bit about yourself"
          required
        />
      </div>
      
      <Button type="submit" disabled={loading} className="w-full">
        {loading ? "Saving..." : "Save Changes"}
      </Button>
    </form>
  );
}
