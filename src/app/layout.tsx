import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { ToastProvider } from "@/components/toast";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "CreatorFlow — L'assistant IA des créateurs", template: "%s · CreatorFlow" },
  description:
    "Idées de vidéos, scripts, titres, descriptions, hashtags et calendrier de publication pour TikTok, YouTube Shorts et Instagram Reels.",
};

export const viewport: Viewport = {
  themeColor: "#08080d",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body className="min-h-dvh antialiased">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
