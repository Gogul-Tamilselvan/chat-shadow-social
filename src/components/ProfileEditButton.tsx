
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { User } from "lucide-react";
import { ProfileEditDialog } from "./ProfileEditDialog";

export function ProfileEditButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button 
        variant="ghost" 
        size="sm" 
        className="flex items-center gap-2" 
        onClick={() => setIsOpen(true)}
      >
        <User className="h-4 w-4" />
        Edit Profile
      </Button>

      <ProfileEditDialog open={isOpen} onOpenChange={setIsOpen} />
    </>
  );
}
