import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/AuthForm";
import { GuestRoute } from "@/components/auth/RouteGuards";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to continue your CrimsonChat conversations.",
};

export default function LoginPage() {
  return (
    <GuestRoute>
      <AuthForm mode="login" />
    </GuestRoute>
  );
}
