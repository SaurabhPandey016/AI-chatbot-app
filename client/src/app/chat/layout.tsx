import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ProtectedRoute } from "@/components/auth/RouteGuards";
import { ChatWorkspace } from "@/components/chat/ChatWorkspace";

export const metadata: Metadata = {
  title: "Your conversations",
  description: "Chat with your personalized CrimsonChat assistant.",
};

export default function ChatLayout({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute>
      <ChatWorkspace>{children}</ChatWorkspace>
    </ProtectedRoute>
  );
}
