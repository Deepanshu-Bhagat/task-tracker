import { Geist } from "next/font/google";

import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const geist = Geist({ variable: "--font-sans", subsets: ["latin"] });

export const metadata = {
  title: { default: "Task Tracker", template: "%s | Task Tracker" },
  description: "Track and manage your tasks.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geist.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-muted/30">
        <main className="flex flex-1 flex-col">{children}</main>
        <Toaster position="bottom-right" />
      </body>
    </html>
  );
}
