export type ThemeMode = "LIGHT" | "DARK" | "SYSTEM";
export type FeedbackRating = "UP" | "DOWN";

export interface UserSettings {
  chatbotName: string;
  theme: ThemeMode;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
  settings: UserSettings | null;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface UpdateSettingsInput {
  chatbotName?: string;
  theme?: ThemeMode;
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export interface ConversationListItem extends Conversation {
  lastMessage: {
    id: string;
    role: "USER" | "ASSISTANT";
    content: string;
    createdAt: string;
  } | null;
}

export interface ConversationPage {
  conversations: ConversationListItem[];
  nextCursor: string | null;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  role: "USER" | "ASSISTANT";
  content: string;
  createdAt: string;
}

export interface ConversationMessage extends Omit<ChatMessage, "conversationId"> {
  feedbackRating: FeedbackRating | null;
}

export interface MessagePage {
  conversation: Pick<Conversation, "id" | "title">;
  messages: ConversationMessage[];
  nextCursor: string | null;
}

export interface Feedback {
  messageId: string;
  rating: FeedbackRating;
  comment: string | null;
  createdAt: string;
}

export interface FeedbackInput {
  rating: FeedbackRating;
  comment?: string;
}

export interface HealthStatus {
  server: "up";
  database: "up" | "down";
  time: string;
}
