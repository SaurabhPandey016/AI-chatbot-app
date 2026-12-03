import type { Metadata } from "next";
import { HomeContent } from "@/components/layout/HomeContent";

export const metadata: Metadata = {
  title: "Thoughtful AI conversations",
  description:
    "Explore ideas, untangle questions, and turn inspiration into action with CrimsonChat.",
};

export default function Home() {
  return <HomeContent />;
}
