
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

interface HamburgerMenuProps {
  handleLogout: () => void;
}

export function HamburgerMenu({ handleLogout }: HamburgerMenuProps) {
  const navigate = useNavigate();
  const { isAdmin, isSuperUser } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="flex items-center gap-1">
          <Menu className="h-5 w-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 bg-background">
        <DropdownMenuItem
          className="cursor-pointer"
          onClick={() => {
            navigate("/chat");
            setIsOpen(false);
          }}
        >
          <MessageSquare className="h-4 w-4 mr-2" />
          <span>Chat</span>
        </DropdownMenuItem>

        <DropdownMenuItem
          className="cursor-pointer"
          onClick={() => {
            document.getElementById("profile-button")?.click();
            setIsOpen(false);
          }}
        >
          <User className="h-4 w-4 mr-2" />
          <span>Edit Profile</span>
        </DropdownMenuItem>

        {isAdmin && (
          <DropdownMenuItem
            className="cursor-pointer"
            onClick={() => {
              navigate("/admin");
              setIsOpen(false);
            }}
          >
            <Shield className="h-4 w-4 mr-2" />
            <span>Admin</span>
          </DropdownMenuItem>
        )}

        {isSuperUser && (
          <DropdownMenuItem
            className="cursor-pointer"
            onClick={() => {
              navigate("/superadmin");
              setIsOpen(false);
            }}
          >
            <Shield className="h-4 w-4 mr-2" />
            <span>Super Admin</span>
          </DropdownMenuItem>
        )}

        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="cursor-pointer text-red-500 hover:text-red-500"
          onClick={() => {
            handleLogout();
            setIsOpen(false);
          }}
        >
          <LogOut className="h-4 w-4 mr-2" />
          <span>Logout</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
