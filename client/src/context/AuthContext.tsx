"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { ApiError, api } from "@/lib/api";
import type { AuthStatus } from "@/types/auth";
import type {
  AuthUser,
  LoginInput,
  RegisterInput,
  ThemeMode,
  UpdateSettingsInput,
  UserSettings,
} from "@/types/api";

interface AuthContextValue {
  status: AuthStatus;
  user: AuthUser | null;
  settings: UserSettings | null;
  error: string | null;
  refreshAuth: () => Promise<void>;
  refreshSettings: () => Promise<UserSettings | null>;
  login: (input: LoginInput) => Promise<AuthUser>;
  register: (input: RegisterInput) => Promise<AuthUser>;
  logout: () => Promise<void>;
  updateSettings: (
    input: UpdateSettingsInput,
  ) => Promise<UserSettings | null>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const getNextTheme = (theme: ThemeMode): string => theme.toLowerCase();

export function AuthProvider({ children }: { children: ReactNode }) {
  const { setTheme } = useTheme();
  const [status, setStatus] = useState<AuthStatus>("checking");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [error, setError] = useState<string | null>(null);
  const hasCheckedInitialAuth = useRef(false);

  const applySettings = useCallback(
    (savedSettings: UserSettings) => {
      setSettings(savedSettings);
      setTheme(getNextTheme(savedSettings.theme));
    },
    [setTheme],
  );

  const loadSettings = useCallback(async (): Promise<UserSettings | null> => {
    try {
      const savedSettings = await api.settings.get();
      applySettings(savedSettings);
      return savedSettings;
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) {
        setUser(null);
        setSettings(null);
        setStatus("unauthenticated");
        return null;
      }

      toast.error(
        requestError instanceof ApiError
          ? requestError.message
          : "Your saved preferences could not be loaded.",
      );
      return null;
    }
  }, [applySettings]);

  // Resolve the cookie-backed session here because the Vercel client cannot read Render cookies.
  const refreshAuth = useCallback(async (): Promise<void> => {
    setStatus("checking");
    setError(null);

    try {
      const currentUser = await api.auth.me();
      setUser(currentUser);

      if (currentUser.settings) {
        applySettings(currentUser.settings);
      }

      setStatus("authenticated");
      await loadSettings();
    } catch (requestError) {
      setUser(null);
      setSettings(null);

      if (requestError instanceof ApiError && requestError.status === 401) {
        setStatus("unauthenticated");
        return;
      }

      const message =
        requestError instanceof ApiError
          ? requestError.message
          : "Unable to check your session. The server may be waking up.";
      setError(message);
      setStatus("unavailable");
    }
  }, [applySettings, loadSettings]);

  const acceptAuthenticatedUser = useCallback(
    async (authenticatedUser: AuthUser): Promise<AuthUser> => {
      setUser(authenticatedUser);
      setError(null);

      if (authenticatedUser.settings) {
        applySettings(authenticatedUser.settings);
      }

      setStatus("authenticated");
      await loadSettings();
      return authenticatedUser;
    },
    [applySettings, loadSettings],
  );

  const login = useCallback(
    async (input: LoginInput) =>
      acceptAuthenticatedUser(await api.auth.login(input)),
    [acceptAuthenticatedUser],
  );

  const register = useCallback(
    async (input: RegisterInput) =>
      acceptAuthenticatedUser(await api.auth.register(input)),
    [acceptAuthenticatedUser],
  );

  const logout = useCallback(async (): Promise<void> => {
    await api.auth.logout();
    setUser(null);
    setSettings(null);
    setError(null);
    setStatus("unauthenticated");
  }, []);

  const updateSettings = useCallback(
    async (
      input: UpdateSettingsInput,
    ): Promise<UserSettings | null> => {
      if (!user) {
        if (input.theme && Object.keys(input).length === 1) {
          setTheme(getNextTheme(input.theme));
          return null;
        }

        throw new ApiError(
          "Sign in to update your account settings.",
          401,
          "UNAUTHENTICATED",
        );
      }

      const updatedSettings = await api.settings.update(input);
      applySettings(updatedSettings);
      return updatedSettings;
    },
    [applySettings, setTheme, user],
  );

  useEffect(() => {
    if (hasCheckedInitialAuth.current) {
      return;
    }

    hasCheckedInitialAuth.current = true;
    void refreshAuth();
  }, [refreshAuth]);

  return (
    <AuthContext.Provider
      value={{
        status,
        user,
        settings,
        error,
        refreshAuth,
        refreshSettings: loadSettings,
        login,
        register,
        logout,
        updateSettings,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }

  return context;
}
