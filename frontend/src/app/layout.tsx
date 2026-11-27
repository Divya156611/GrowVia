import type { Metadata } from "next";
import "./globals.css";
import { ToastProvider } from "@/components/ToastContext";
import RouteGuard from "@/components/RouteGuard";

export const metadata: Metadata = {
  title: "GrowVia ⚡ Peer Student Skill Exchange & AI Mentorship",
  description: "Peer-to-peer student micro-mentorship, skill exchange, and AI-guided learning platform",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-[#FAF9F6] text-[#18181B] antialiased selection:bg-[#A3E635] selection:text-[#18181B]">
        <ToastProvider>
          <RouteGuard>
            {children}
          </RouteGuard>
        </ToastProvider>
      </body>
    </html>
  );
}
