
import React from "react";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";

interface UserListHeaderProps {
  onRefresh?: () => Promise<void>;
}

export function UserListHeader({ onRefresh }: UserListHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-4">
      <h2 className="text-sm font-medium">Users</h2>
      
      {onRefresh && (
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-7 w-7"
          onClick={onRefresh}
          title="Refresh users"
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </Button>
      )}
    </div>
  );
}
