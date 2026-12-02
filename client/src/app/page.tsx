import type { Metadata } from "next";
import { HomeContent } from "@/components/layout/HomeContent";

export const metadata: Metadata = {
  title: "AI conversations made thoughtful",
  description:
    "Start a conversation with CrimsonChat, your helpful AI assistant.",
};

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-16">
      <section className="w-full max-w-2xl rounded-2xl border border-border bg-card p-8 text-card-foreground shadow-sm sm:p-12">
        <span className="bg-primary-gradient inline-flex rounded-full px-3 py-1 text-sm font-medium text-primary-foreground">
          CrimsonChat
        </span>
        <HomeContent />
      </section>
    </main>
  );
}
