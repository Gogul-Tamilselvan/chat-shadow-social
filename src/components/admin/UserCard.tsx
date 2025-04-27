
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Pencil } from "lucide-react";
import { DialogTrigger } from "@/components/ui/dialog";
import { User } from "@/types/user";
import { cn } from "@/lib/utils";

interface UserCardProps {
  user: User;
  onEdit: (user: User) => void;
}

export function UserCard({ user, onEdit }: UserCardProps) {
  return (
    <div className="p-4 border rounded-lg space-y-4">
      <div className="flex items-center space-x-4">
        <div className="relative">
          <Avatar className="h-16 w-16">
            <AvatarImage src={user.photoURL} />
            <AvatarFallback>{user.displayName?.[0]}</AvatarFallback>
          </Avatar>
          <div className={cn(
            "absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white",
            user.online ? "bg-green-500" : "bg-gray-300"
          )} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{user.displayName}</p>
          <p className="text-sm text-muted-foreground truncate">{user.email}</p>
          <p className="text-xs text-muted-foreground">
            {user.online ? "Online" : `Last seen: ${new Date(user.lastSeen).toLocaleString()}`}
          </p>
        </div>
      </div>
      
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="w-full"
          onClick={() => onEdit(user)}
        >
          <Pencil className="h-4 w-4 mr-2" />
          Edit Profile
        </Button>
      </DialogTrigger>
    </div>
  );
}
