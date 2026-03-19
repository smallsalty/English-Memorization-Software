import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "English Memorization MVP",
  description: "Three-pass English word memorization app",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
