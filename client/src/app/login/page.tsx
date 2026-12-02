import { AuthForm } from "@/components/auth/AuthForm";
import { GuestRoute } from "@/components/auth/RouteGuards";

export default function LoginPage() {
  return (
    <GuestRoute>
      <AuthForm mode="login" />
    </GuestRoute>
  );
}
