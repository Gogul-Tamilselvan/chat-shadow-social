
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useChat } from "@/contexts/ChatContext";
import { Skeleton } from "@/components/ui/skeleton";

export default function Index() {
  const { currentUser, isLoading } = useAuth();
  const { defaultRoom } = useChat();
  const navigate = useNavigate();

  useEffect(() => {
    if (isLoading) return;

    if (!currentUser) {
      navigate("/login");
    } else {
      navigate("/chat");
    }
  }, [currentUser, isLoading, defaultRoom, navigate]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="w-[300px] space-y-4">
          <Skeleton className="h-12 w-full rounded-lg" />
          <Skeleton className="h-4 w-3/4 rounded-lg" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-full rounded-lg" />
            <Skeleton className="h-4 w-full rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  return null;
}
