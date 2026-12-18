"use client";

import { useState } from "react";

const NAV_ITEMS = ["Dashboard", "Workspace", "Projects", "Knowledge", "Issues", "LinkedIn"];

export default function HomePage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [activeNav, setActiveNav] = useState("Dashboard");

  const toggleTheme = () => {
    setDarkMode((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      return next;
    });
  };

  return (
    <div className="min-h-screen flex">
      <aside
        className={`${
          sidebarOpen ? "w-60" : "w-16"
        } transition-all duration-200 border-r border-rose-200 dark:border-rose-900/50 bg-white/80 dark:bg-[#24161c] flex flex-col justify-between p-3`}
      >
        <div>
          <div className="flex items-center justify-between mb-6">
            {sidebarOpen && (
              <span className="font-bold text-lg text-roseBrand-600 dark:text-rose-400">
                SIKI
              </span>
            )}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="px-2 py-1 text-xs rounded border border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900/40"
              aria-label="Toggle sidebar"
            >
              {sidebarOpen ? "«" : "»"}
            </button>
          </div>
          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item}
                onClick={() => setActiveNav(item)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition ${
                  activeNav === item
                    ? "bg-roseBrand-600 text-white"
                    : "hover:bg-rose-100 dark:hover:bg-rose-900/30"
                }`}
              >
                {sidebarOpen ? item : item[0]}
              </button>
            ))}
          </nav>
        </div>

        <button
          onClick={toggleTheme}
          className="w-full px-3 py-2 rounded-lg text-xs border border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900/40"
        >
          {sidebarOpen ? (darkMode ? "Light Mode" : "Dark Mode") : darkMode ? "☀" : "🌙"}
        </button>
      </aside>

      <main className="flex-1 p-6 md:p-8">
        <header className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-roseBrand-700 dark:text-rose-300">
              {activeNav}
            </h1>
            <p className="text-sm text-slate-600 dark:text-rose-200/70">
              SIKI Personal Secretary — Local-First Workspace (Port 3001)
            </p>
          </div>
          <span className="text-xs px-3 py-1 rounded-full bg-rose-100 text-roseBrand-700 dark:bg-rose-900/50 dark:text-rose-200">
            Phase 3.1 Core UI
          </span>
        </header>

        <section className="grid gap-4 md:grid-cols-3">
          <div className="p-4 rounded-xl bg-white dark:bg-[#24161c] border border-rose-200 dark:border-rose-900/50 shadow-sm">
            <h2 className="font-semibold text-sm text-roseBrand-600 dark:text-rose-400">Database</h2>
            <p className="text-xs mt-1 text-slate-600 dark:text-rose-200/70">
              Isolated PostgreSQL 17 + pgvector on port 5435
            </p>
          </div>
          <div className="p-4 rounded-xl bg-white dark:bg-[#24161c] border border-rose-200 dark:border-rose-900/50 shadow-sm">
            <h2 className="font-semibold text-sm text-roseBrand-600 dark:text-rose-400">Backend API</h2>
            <p className="text-xs mt-1 text-slate-600 dark:text-rose-200/70">
              FastAPI service on port 8000 (/health, /api/v1/projects, /api/v1/records)
            </p>
          </div>
          <div className="p-4 rounded-xl bg-white dark:bg-[#24161c] border border-rose-200 dark:border-rose-900/50 shadow-sm">
            <h2 className="font-semibold text-sm text-roseBrand-600 dark:text-rose-400">Next Phase</h2>
            <p className="text-xs mt-1 text-slate-600 dark:text-rose-200/70">
              Phase 4: MCP Server integration
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
