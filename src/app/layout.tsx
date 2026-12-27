import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "UX Scanner — Research, Battle-Hardened Q&A & Live UX Sandboxes",
  description:
    "Discover emerging and battle-tested UX best practices, get real-world UX answers, and spin up interactive test projects in seconds.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="h-dvh overflow-hidden bg-bg text-text antialiased">{children}</body>
    </html>
  );
}
