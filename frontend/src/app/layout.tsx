import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SIKI — Personal Secretary",
  description: "Local-first project memory and work secretary"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#f8fafc] text-slate-900 dark:bg-[#0d0e14] dark:text-slate-100 antialiased transition-colors duration-200">
        {children}
      </body>
    </html>
  );
}
