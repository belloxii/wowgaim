import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "WOWgAIm — Create. Play. Compete.",
  description: "Create and share games. Join challenges. Compete with your people.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
