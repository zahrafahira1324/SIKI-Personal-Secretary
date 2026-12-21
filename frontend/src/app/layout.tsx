import type { Metadata } from "next";
import "./globals.css";
import SikiAmbient3D from "../components/SikiAmbient3D";

export const metadata: Metadata = {
  title: "SIKI — Personal Secretary",
  description: "Local-first project memory and work secretary"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#f8fafc] text-slate-900 dark:bg-[#0d0e14] dark:text-slate-100 antialiased transition-colors duration-200">
        <SikiAmbient3D />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
