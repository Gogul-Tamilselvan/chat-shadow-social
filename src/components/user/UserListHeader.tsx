
import React from "react";
import { useChat } from "@/contexts/ChatContext";

interface UserListHeaderProps {
  onRefresh?: () => void;
}

export function UserListHeader({ onRefresh }: UserListHeaderProps) {
  const { loadingUsers } = useChat();
  
  return (
    <div className="flex justify-between items-center mb-2">
      <h2 className="text-lg font-semibold">Users</h2>
      
      {onRefresh && (
        <button 
          onClick={onRefresh}
          disabled={loadingUsers}
          className="text-gray-400 hover:text-white p-1 rounded hover:bg-gray-800 transition-colors"
          title="Refresh users list"
        >
          {loadingUsers ? (
            <span className="animate-spin inline-block">⟳</span>
          ) : (
            <span>⟳</span>
          )}
        </button>
      )}
    </div>
  );
}
