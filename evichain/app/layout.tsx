import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { AuthProvider } from "@/lib/auth-context";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://evichain.example"),
  title: {
    default: "EviChain · Secure chain of custody for digital evidence",
    template: "%s · EviChain",
  },
  description:
    "EviChain fingerprints digital evidence with SHA-256, records every custody transfer in an append-only audit ledger, and lets anyone verify a file independently.",
  keywords: [
    "chain of custody",
    "digital evidence",
    "SHA-256",
    "digital forensics",
    "audit trail",
  ],
  openGraph: {
    title: "EviChain · Secure chain of custody for digital evidence",
    description:
      "Register, track and independently verify digital evidence with SHA-256 fingerprints and an append-only audit ledger.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0f172a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
