
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { FriendRequests } from "./FriendRequests";

export function NotificationDrawer() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon">
          <Bell className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent>
        <div className="space-y-4 py-4">
          <h2 className="font-semibold text-lg px-2">Notifications</h2>
          <FriendRequests />
        </div>
      </SheetContent>
    </Sheet>
  );
}
