import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SIKI — Personal Secretary",
  description: "Local-first project memory and work secretary"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-roseBrand-50 text-slate-900 dark:bg-[#1a1014] dark:text-rose-50 antialiased">
        {children}
      </body>
    </html>
  );
}
