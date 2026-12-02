import type { Metadata } from "next";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { StatusBanner } from "@/components/status/StatusBanner";
import { AuthProvider } from "@/context/AuthContext";
import { ServiceStatusProvider } from "@/context/ServiceStatusContext";
import { SocketProvider } from "@/context/SocketContext";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "CrimsonChat | AI Chat",
    template: "%s | CrimsonChat",
  },
  description:
    "A thoughtful space for helpful AI conversations, with streaming replies and saved chat history.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          storageKey="crimsonchat-theme"
        >
          <AuthProvider>
            <SocketProvider>
              <ServiceStatusProvider>
                <TooltipProvider>
                  <Toaster />
                  <Navbar />
                  <div className="flex min-h-screen flex-col pt-16">
                    <StatusBanner />
                    <div className="flex-1">{children}</div>
                    <Footer />
                  </div>
                </TooltipProvider>
              </ServiceStatusProvider>
            </SocketProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
