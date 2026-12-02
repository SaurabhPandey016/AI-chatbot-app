import type { Metadata } from "next";
import SettingsPageContent from "@/components/settings/SettingsForm";

export const metadata: Metadata = {
  title: "Settings",
  description: "Personalize your CrimsonChat assistant and appearance.",
};

export default function SettingsPage() {
  return <SettingsPageContent />;
}
