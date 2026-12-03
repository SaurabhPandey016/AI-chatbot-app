import { ChatPanel } from "@/components/chat/ChatPanel";

// Conversation routes resolve their private URL state in the authenticated client.
export const instant = false;

export default function ConversationChatPage() {
  return <ChatPanel />;
}
