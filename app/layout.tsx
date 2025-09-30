import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ServiceWorker RPC Demo",
  description: "Demonstrating RPC between ServiceWorker and Next.js",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}