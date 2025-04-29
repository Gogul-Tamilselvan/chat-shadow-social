
import React from "react";

interface UserListEmptyProps {
  query: string;
}

export function UserListEmpty({ query }: UserListEmptyProps) {
  return (
    <div className="text-center py-4 text-muted-foreground text-sm">
      {query 
        ? `No users found matching "${query}"` 
        : "No users found"}
    </div>
  );
}
