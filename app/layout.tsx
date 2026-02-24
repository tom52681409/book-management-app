import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "書籍管理",
  description: "書籍管理應用",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-TW">
      <body className="antialiased min-h-screen bg-slate-50">
        {children}
      </body>
    </html>
  );
}
