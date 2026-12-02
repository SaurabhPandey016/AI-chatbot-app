import { AuthForm } from "@/components/auth/AuthForm";
import { GuestRoute } from "@/components/auth/RouteGuards";

export default function RegisterPage() {
  return (
    <GuestRoute>
      <AuthForm mode="register" />
    </GuestRoute>
  );
}
