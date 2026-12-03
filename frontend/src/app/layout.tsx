import type { Metadata } from "next";
import { Providers } from "./providers";
import "./globals.css";
export const metadata: Metadata = {
  title: "WOWgAIm — Create. Play. Compete.",
  description: "Create and share games. Join challenges. Compete with your people.",
  applicationName: "WOWgAIm",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><Providers>{children}</Providers></body></html>;
}
