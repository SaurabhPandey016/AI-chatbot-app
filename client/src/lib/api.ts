import type {
  AuthUser,
  Conversation,
  ConversationPage,
  Feedback,
  FeedbackInput,
  HealthStatus,
  LoginInput,
  MessagePage,
  RegisterInput,
  UpdateSettingsInput,
  UserSettings,
} from "@/types/api";

interface ApiSuccessEnvelope<T> {
  success: true;
  data: T;
}

interface ApiFailureEnvelope {
  success: false;
  message: string;
  code: string;
}

export interface ConversationQuery {
  q?: string;
  cursor?: string;
  limit?: number;
}

export interface MessageQuery {
  cursor?: string;
  limit?: number;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isApiSuccess = (
  value: unknown,
): value is ApiSuccessEnvelope<unknown> =>
  isRecord(value) && value.success === true && "data" in value;

const isApiFailure = (value: unknown): value is ApiFailureEnvelope =>
  isRecord(value) &&
  value.success === false &&
  typeof value.message === "string" &&
  typeof value.code === "string";

const buildApiUrl = (path: string): string => {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");

  if (!baseUrl) {
    throw new ApiError(
      "The API URL is not configured. Set NEXT_PUBLIC_API_URL and restart the client.",
      0,
      "API_URL_MISSING",
    );
  }

  return `${baseUrl}/${path.replace(/^\/+/, "")}`;
};

// Keep network, credentials, and response-envelope handling consistent across endpoints.
const request = async <TData>(
  path: string,
  options: RequestInit = {},
): Promise<TData> => {
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");

  if (typeof options.body === "string" && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const url = buildApiUrl(path);
  let response: Response;

  try {
    response = await fetch(url, {
      ...options,
      headers,
      credentials: "include",
    });
  } catch {
    throw new ApiError(
      "Unable to reach the server. It may be waking up; please try again.",
      0,
      "NETWORK_ERROR",
    );
  }

  let payload: unknown;

  try {
    payload = await response.json();
  } catch {
    throw new ApiError(
      "The server returned an invalid response. Please try again.",
      response.status,
      "INVALID_RESPONSE",
    );
  }

  if (!response.ok || !isApiSuccess(payload)) {
    if (isApiFailure(payload)) {
      throw new ApiError(payload.message, response.status, payload.code);
    }

    throw new ApiError(
      "The server could not complete the request. Please try again.",
      response.status,
      "REQUEST_FAILED",
    );
  }

  return payload.data as TData;
};

const toQueryString = (
  values: Record<string, string | number | undefined>,
): string => {
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined && value !== "") {
      query.set(key, String(value));
    }
  }

  const serialized = query.toString();
  return serialized ? `?${serialized}` : "";
};

export const api = {
  auth: {
    register: (input: RegisterInput) =>
      request<AuthUser>("auth/register", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    login: (input: LoginInput) =>
      request<AuthUser>("auth/login", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    logout: () =>
      request<{ message: string }>("auth/logout", { method: "POST" }),
    me: () => request<AuthUser>("auth/me"),
  },
  settings: {
    get: () => request<UserSettings>("settings"),
    update: (input: UpdateSettingsInput) =>
      request<UserSettings>("settings", {
        method: "PATCH",
        body: JSON.stringify(input),
      }),
  },
  conversations: {
    list: (query: ConversationQuery = {}) =>
      request<ConversationPage>(
        `conversations${toQueryString({
          q: query.q,
          cursor: query.cursor,
          limit: query.limit,
        })}`,
      ),
    create: (title?: string) =>
      request<Conversation>("conversations", {
        method: "POST",
        body: JSON.stringify(title ? { title } : {}),
      }),
    messages: (conversationId: string, query: MessageQuery = {}) =>
      request<MessagePage>(
        `conversations/${encodeURIComponent(conversationId)}/messages${toQueryString({
          cursor: query.cursor,
          limit: query.limit,
        })}`,
      ),
    rename: (conversationId: string, title: string) =>
      request<Conversation>(`conversations/${encodeURIComponent(conversationId)}`, {
        method: "PATCH",
        body: JSON.stringify({ title }),
      }),
    remove: (conversationId: string) =>
      request<{ id: string }>(
        `conversations/${encodeURIComponent(conversationId)}`,
        { method: "DELETE" },
      ),
  },
  feedback: {
    upsert: (messageId: string, input: FeedbackInput) =>
      request<Feedback>(
        `messages/${encodeURIComponent(messageId)}/feedback`,
        {
          method: "POST",
          body: JSON.stringify(input),
        },
      ),
    remove: (messageId: string) =>
      request<{ messageId: string; deleted: boolean }>(
        `messages/${encodeURIComponent(messageId)}/feedback`,
        { method: "DELETE" },
      ),
  },
  health: {
    get: () => request<HealthStatus>("health"),
  },
};
