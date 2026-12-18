import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SIKI — Personal Secretary",
  description: "Local-first project memory and work secretary"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gradient-to-br from-pink-50 via-sky-50 to-blue-50 text-slate-900 dark:bg-[#13111c] dark:text-sky-50 antialiased">
        {children}
      </body>
    </html>
  );
}
