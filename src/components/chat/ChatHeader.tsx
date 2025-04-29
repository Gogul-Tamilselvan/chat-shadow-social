
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Shield, LogOut } from "lucide-react";
import { NotificationDrawer } from "@/components/NotificationDrawer";
import { ProfileEditButton } from "@/components/ProfileEditButton";

interface ChatHeaderProps {
  handleLogout: () => void;
}

export function ChatHeader({ handleLogout }: ChatHeaderProps) {
  const navigate = useNavigate();
  const { isAdmin, isSuperUser } = useAuth();

  return (
    <div className="px-4 py-3 flex items-center justify-between border-b">
      <h2 className="text-lg font-semibold">ChatApp</h2>
      <div className="flex gap-2">
        <NotificationDrawer />
        {isAdmin && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/admin")}
            className="flex items-center gap-1"
          >
            <Shield className="h-4 w-4" />
            <span className="hidden sm:inline">Admin</span>
          </Button>
        )}
        {isSuperUser && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/superadmin")}
            className="flex items-center gap-1"
          >
            <Shield className="h-4 w-4" />
            <span className="hidden sm:inline">Super</span>
          </Button>
        )}
        <ProfileEditButton />
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLogout}
          className="flex items-center gap-1"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Logout</span>
        </Button>
      </div>
    </div>
  );
}
