import type { Metadata, Viewport } from "next";
import { DM_Sans, JetBrains_Mono } from "next/font/google";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/ui/ThemeProvider";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "Comniwork — Work together, simply.",
    template: "%s · Comniwork",
  },
  description:
    "Comniwork is a work management app for teams: Kanban boards, recurring tasks, notes, and calendar.",
  applicationName: "Comniwork",
  keywords: [
    "work management",
    "kanban",
    "recurring tasks",
    "team notes",
    "project calendar",
  ],
  openGraph: {
    type: "website",
    siteName: "Comniwork",
    title: "Comniwork — Work together, simply.",
    description:
      "Kanban boards, recurring tasks, notes, and calendar — for your whole team.",
    url: appUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: "Comniwork — Work together, simply.",
    description:
      "Kanban boards, recurring tasks, notes, and calendar — for your whole team.",
  },
};

export const viewport: Viewport = {
  themeColor: "#4F46E5",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${jetBrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased text-ink-900" suppressHydrationWarning>
        <ThemeProvider>
          {children}
          <Toaster
            position="bottom-right"
            richColors
            closeButton
            theme="system"
            toastOptions={{ style: { fontFamily: "var(--font-dm-sans)" } }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
