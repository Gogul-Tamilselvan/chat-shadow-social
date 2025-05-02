
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Menu, LogOut, Shield, User, MessageSquare } from "lucide-react";
import { ProfileEditDialog } from "./ProfileEditDialog"; // Import the dialog directly

interface HamburgerMenuProps {
  handleLogout: () => void;
}

export function HamburgerMenu({ handleLogout }: HamburgerMenuProps) {
  const navigate = useNavigate();
  const { currentUser, isAdmin, isSuperUser } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false); // Add state for profile dialog

  const handleNavigate = (path: string) => {
    navigate(path);
    setIsOpen(false);
  };

  const handleProfileEdit = () => {
    setIsProfileOpen(true); // Open profile dialog directly
    setIsOpen(false);
  };

  return (
    <>
      <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-9 w-9 flex items-center justify-center">
            <Menu className="h-5 w-5" />
            <span className="sr-only">Menu</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem
            className="cursor-pointer"
            onClick={() => handleNavigate("/chat")}
          >
            <MessageSquare className="h-4 w-4 mr-2" />
            <span>Chat</span>
          </DropdownMenuItem>

          <DropdownMenuItem
            className="cursor-pointer"
            onClick={handleProfileEdit}
          >
            <User className="h-4 w-4 mr-2" />
            <span>Edit Profile</span>
          </DropdownMenuItem>

          {isAdmin && (
            <DropdownMenuItem
              className="cursor-pointer"
              onClick={() => handleNavigate("/admin")}
            >
              <Shield className="h-4 w-4 mr-2" />
              <span>Admin</span>
            </DropdownMenuItem>
          )}

          {isSuperUser && (
            <DropdownMenuItem
              className="cursor-pointer"
              onClick={() => handleNavigate("/superadmin")}
            >
              <Shield className="h-4 w-4 mr-2" />
              <span>Super Admin</span>
            </DropdownMenuItem>
          )}

          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="cursor-pointer text-red-500 hover:text-red-500"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4 mr-2" />
            <span>Logout</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Add the profile dialog directly in the component */}
      <ProfileEditDialog open={isProfileOpen} onOpenChange={setIsProfileOpen} />
    </>
  );
}
