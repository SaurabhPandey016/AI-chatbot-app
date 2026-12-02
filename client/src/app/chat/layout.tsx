import type { ReactNode } from "react";
import { ProtectedRoute } from "@/components/auth/RouteGuards";
import { ChatWorkspace } from "@/components/chat/ChatWorkspace";

export default function ChatLayout({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute>
      <ChatWorkspace>{children}</ChatWorkspace>
    </ProtectedRoute>
  );
}
