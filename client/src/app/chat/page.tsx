import { ChatPanel } from "@/components/chat/ChatPanel";

// Private chat waits for the client-side session check before showing conversation data.
export const instant = false;

export default function NewChatPage() {
  return <ChatPanel />;
}
