import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/AuthForm";
import { GuestRoute } from "@/components/auth/RouteGuards";

export const metadata: Metadata = {
  title: "Create your account",
  description: "Create a CrimsonChat account to save your conversations.",
};

export default function RegisterPage() {
  return (
    <GuestRoute>
      <AuthForm mode="register" />
    </GuestRoute>
  );
}
