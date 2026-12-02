import { MessageCircle } from "lucide-react";
import { APP_NAME } from "@/lib/public-config";

export function Brand() {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="bg-primary-gradient flex size-8 items-center justify-center rounded-xl text-white shadow-sm">
        <MessageCircle aria-hidden="true" className="size-4" />
      </span>
      <span className="text-sm font-bold tracking-tight sm:text-base">
        {APP_NAME}
      </span>
    </span>
  );
}
