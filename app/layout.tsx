import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./design-tokens.css";
import "./components.css";
import "./globals.css";
import { AuthProvider } from "./auth-context";
import { NotificationProvider } from "./notification-context";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: {
    template: "%s | EviChain",
    default: "EviChain — Evidence Integrity Platform",
  },
  description:
    "SHA-256 verified chain-of-custody evidence management for investigative teams. Court-ready. Built for SIH 2026.",
  keywords: ["evidence management", "chain of custody", "SHA-256", "digital forensics"],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <AuthProvider>
          <NotificationProvider>
            {children}
          </NotificationProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
