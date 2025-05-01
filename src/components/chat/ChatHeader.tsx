
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { NotificationDrawer } from "@/components/NotificationDrawer";
import { HamburgerMenu } from "@/components/HamburgerMenu";
import { ProfileEditButton } from "@/components/ProfileEditButton";

interface ChatHeaderProps {
  handleLogout: () => void;
}

export function ChatHeader({ handleLogout }: ChatHeaderProps) {
  return (
    <div className="px-4 py-3 flex items-center justify-between border-b">
      <h2 className="text-lg font-semibold">ChatApp</h2>
      <div className="flex gap-2 items-center">
        <NotificationDrawer />
        <ProfileEditButton />
        <HamburgerMenu handleLogout={handleLogout} />
      </div>
    </div>
  );
}
