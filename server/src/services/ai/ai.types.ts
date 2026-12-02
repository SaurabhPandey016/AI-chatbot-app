export type ChatTurn = {
  role: "user" | "assistant";
  content: string;
};

export interface AIProvider {
  streamReply(input: {
    systemPrompt: string;
    history: ChatTurn[];
    signal: AbortSignal;
  }): AsyncGenerator<string>;
}
