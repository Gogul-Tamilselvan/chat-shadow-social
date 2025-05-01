
import { Button } from "@/components/ui/button";
import { User } from "lucide-react";
import { useState } from "react";
import { ProfileEditDialog } from "./ProfileEditDialog";

export function ProfileEditButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button 
        id="profile-button"
        variant="ghost" 
        size="sm" 
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-1"
      >
        <User className="h-4 w-4" />
        <span className="hidden sm:inline">Profile</span>
      </Button>
      <ProfileEditDialog open={isOpen} onOpenChange={setIsOpen} />
    </>
  );
}
