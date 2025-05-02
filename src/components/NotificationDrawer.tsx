
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { FriendRequests } from "./FriendRequests";
import { useState, useEffect } from "react";
import { getPendingFriendRequests } from "@/lib/friendRequests";
import { useAuth } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";

export function NotificationDrawer() {
  const [requestCount, setRequestCount] = useState(0);
  const { currentUser } = useAuth();
  
  useEffect(() => {
    if (!currentUser) return;
    
    const checkPendingRequests = async () => {
      const requests = await getPendingFriendRequests(currentUser.id);
      setRequestCount(requests.length);
    };
    
    checkPendingRequests();
    
    // Re-check every 30 seconds
    const interval = setInterval(checkPendingRequests, 30000);
    return () => clearInterval(interval);
  }, [currentUser]);
  
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button 
          variant="ghost" 
          size="icon" 
          className="relative flex items-center justify-center" 
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" />
          {requestCount > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
            >
              {requestCount}
            </Badge>
          )}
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
