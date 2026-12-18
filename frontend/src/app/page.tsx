"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import AuthGate, { AuthUser } from "@/components/AuthGate";

const API_BASE = "http://127.0.0.1:8000";
const NAV_ITEMS = ["Dashboard", "Workspace", "Projects", "Knowledge", "Issues", "LinkedIn"];

type Project = { id: string; slug: string; name: string; description?: string; status: string; classification: string };
type RecordItem = { id: string; project_id: string; category: string; title: string; classification: string; occurred_at: string };
type SummaryItem = { id: string; project_id: string; summary_date: string; content_md: string };
type DraftItem = { id: string; project_id: string; title: string; draft_md: string; status: string };

export default function HomePage() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [activeNav, setActiveNav] = useState("Dashboard");
  const [health, setHealth] = useState<string>("checking...");
  const [projects, setProjects] = useState<Project[]>([]);
  const [records, setRecords] = useState<RecordItem[]>([]);
  const [summaries, setSummaries] = useState<SummaryItem[]>([]);
  const [drafts, setDrafts] = useState<DraftItem[]>([]);
  const [searchQ, setSearchQ] = useState("");
  const [searchResults, setSearchResults] = useState<RecordItem[]>([]);
  const cursorGlowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user || !cursorGlowRef.current) return;
    const xTo = gsap.quickTo(cursorGlowRef.current, "x", { duration: 0.45, ease: "power3.out" });
    const yTo = gsap.quickTo(cursorGlowRef.current, "y", { duration: 0.45, ease: "power3.out" });
    const onMove = (e: MouseEvent) => {
      xTo(e.clientX - 140);
      yTo(e.clientY - 140);
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [user]);

  // Form states
  const [projSlug, setProjSlug] = useState("");
  const [projName, setProjName] = useState("");
  const [recProjectId, setRecProjectId] = useState("");
  const [recCategory, setRecCategory] = useState("implementation");
  const [recTitle, setRecTitle] = useState("");
  const [recContent, setRecContent] = useState("");
  const [draftTitle, setDraftTitle] = useState("");

  const loadAll = async () => {
    try {
      const h = await fetch(`${API_BASE}/health`).then((r) => r.json());
      setHealth(`${h.status} (${h.database})`);
    } catch {
      setHealth("offline");
    }
    try {
      const p = await fetch(`${API_BASE}/api/v1/projects`).then((r) => r.json());
      setProjects(p.items || []);
      if (p.items?.length && !recProjectId) setRecProjectId(p.items[0].id);
      const rec = await fetch(`${API_BASE}/api/v1/records`).then((r) => r.json());
      setRecords(rec.items || []);
      const sum = await fetch(`${API_BASE}/api/v1/knowledge/daily-summary`).then((r) => r.json());
      setSummaries(sum.items || []);
      const dr = await fetch(`${API_BASE}/api/v1/linkedin/drafts`).then((r) => r.json());
      setDrafts(dr.items || []);
    } catch {
      // Backend offline
    }
  };

  useEffect(() => {
    const saved = localStorage.getItem("siki_user");
    if (saved) {
      try {
        setUser(JSON.parse(saved));
      } catch {
        // ignore invalid json
      }
    }
    setAuthChecked(true);
    loadAll();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("siki_user");
    localStorage.removeItem("siki_token");
    setUser(null);
  };

  if (!authChecked) return null;
  if (!user) return <AuthGate onSuccess={(u) => setUser(u)} />;

  const toggleTheme = () => {
    setDarkMode((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      return next;
    });
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projSlug || !projName) return;
    await fetch(`${API_BASE}/api/v1/projects`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug: projSlug, name: projName }),
    });
    setProjSlug("");
    setProjName("");
    loadAll();
  };

  const handleCreateRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recProjectId || !recTitle || !recContent) return;
    await fetch(`${API_BASE}/api/v1/records`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ project_id: recProjectId, category: recCategory, title: recTitle, content_md: recContent }),
    });
    setRecTitle("");
    setRecContent("");
    loadAll();
  };

  const handleGenerateSummary = async () => {
    if (!recProjectId) return;
    const today = new Date().toISOString().slice(0, 10);
    await fetch(`${API_BASE}/api/v1/knowledge/daily-summary`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ project_id: recProjectId, summary_date: today }),
    });
    loadAll();
  };

  const handleGenerateDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recProjectId || !draftTitle) return;
    await fetch(`${API_BASE}/api/v1/linkedin/drafts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ project_id: recProjectId, title: draftTitle }),
    });
    setDraftTitle("");
    loadAll();
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQ.trim()) return;
    const res = await fetch(`${API_BASE}/api/v1/search?q=${encodeURIComponent(searchQ)}`).then((r) => r.json());
    setSearchResults(res.items || []);
  };

  return (
    <div className="relative min-h-screen flex overflow-hidden">
      <div ref={cursorGlowRef} className="pointer-events-none fixed top-0 left-0 w-72 h-72 rounded-full bg-gradient-to-r from-pink-400/20 to-sky-400/20 blur-3xl z-0" />
      <aside className={`${sidebarOpen ? "w-60" : "w-16"} transition-all duration-200 border-r border-rose-200 dark:border-rose-900/50 bg-white/80 dark:bg-[#24161c] flex flex-col justify-between p-3`}>
        <div>
          <div className="flex items-center justify-between mb-6">
            {sidebarOpen && <span className="font-bold text-lg bg-gradient-to-r from-pink-600 to-sky-600 bg-clip-text text-transparent">SIKI</span>}
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="px-2 py-1 text-xs rounded border border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900/40">
              {sidebarOpen ? "«" : "»"}
            </button>
          </div>
          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item}
                onClick={() => setActiveNav(item)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition ${
                  activeNav === item ? "bg-gradient-to-r from-pink-500 to-sky-500 text-white shadow-sm" : "hover:bg-pink-100/70 dark:hover:bg-sky-900/30"
                }`}
              >
                {sidebarOpen ? item : item[0]}
              </button>
            ))}
          </nav>
        </div>
        <div className="space-y-2">
          <button onClick={toggleTheme} className="w-full px-3 py-2 rounded-lg text-xs border border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900/40">
            {sidebarOpen ? (darkMode ? "Light Mode" : "Dark Mode") : darkMode ? "☀" : "🌙"}
          </button>
          <button onClick={handleLogout} className="w-full px-3 py-2 rounded-lg text-xs text-roseBrand-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900/40">
            {sidebarOpen ? `Logout (${user.username})` : "⏻"}
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6 md:p-8 space-y-6">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-pink-600 to-sky-600 bg-clip-text text-transparent dark:from-pink-400 dark:to-sky-400">{activeNav}</h1>
            <p className="text-xs text-slate-600 dark:text-rose-200/70">Backend: {health}</p>
          </div>
          <button onClick={loadAll} className="text-xs px-3 py-1.5 rounded-lg bg-rose-100 text-roseBrand-700 dark:bg-rose-900/50 dark:text-rose-200 hover:opacity-80">
            Refresh
          </button>
        </header>

        {activeNav === "Dashboard" && (
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="p-4 rounded-xl bg-white/85 dark:bg-[#24161c] border border-pink-200/70 dark:border-sky-900/50 shadow-sm">
                <p className="text-xs text-slate-500">Projects</p>
                <p className="text-2xl font-bold bg-gradient-to-r from-pink-600 to-sky-600 bg-clip-text text-transparent">{projects.length}</p>
              </div>
              <div className="p-4 rounded-xl bg-white/85 dark:bg-[#24161c] border border-pink-200/70 dark:border-sky-900/50 shadow-sm">
                <p className="text-xs text-slate-500">Records</p>
                <p className="text-2xl font-bold bg-gradient-to-r from-pink-600 to-sky-600 bg-clip-text text-transparent">{records.length}</p>
              </div>
              <div className="p-4 rounded-xl bg-white/85 dark:bg-[#24161c] border border-pink-200/70 dark:border-sky-900/50 shadow-sm">
                <p className="text-xs text-slate-500">LinkedIn Drafts</p>
                <p className="text-2xl font-bold bg-gradient-to-r from-pink-600 to-sky-600 bg-clip-text text-transparent">{drafts.length}</p>
              </div>
            </div>
            <form onSubmit={handleSearch} className="flex gap-2">
              <input value={searchQ} onChange={(e) => setSearchQ(e.target.value)} placeholder="Search records..." className="flex-1 px-3 py-2 rounded-lg border border-rose-200 dark:border-rose-800 bg-white dark:bg-[#24161c] text-sm" />
              <button type="submit" className="px-4 py-2 rounded-lg bg-gradient-to-r from-pink-500 to-sky-500 hover:from-pink-600 hover:to-sky-600 text-white text-sm font-medium shadow-sm">Search</button>
            </form>
            {searchResults.length > 0 && (
              <div className="space-y-2">
                {searchResults.map((r) => (
                  <div key={r.id} className="p-3 rounded-lg bg-white dark:bg-[#24161c] border border-rose-200 dark:border-rose-900/50 text-sm">
                    <span className="font-semibold text-roseBrand-600">[{r.category}]</span> {r.title}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeNav === "Projects" && (
          <div className="space-y-4">
            <form onSubmit={handleCreateProject} className="flex flex-wrap gap-2">
              <input value={projSlug} onChange={(e) => setProjSlug(e.target.value)} placeholder="slug (e.g. siki)" className="px-3 py-2 rounded-lg border border-rose-200 dark:border-rose-800 bg-white dark:bg-[#24161c] text-sm" />
              <input value={projName} onChange={(e) => setProjName(e.target.value)} placeholder="Project Name" className="flex-1 px-3 py-2 rounded-lg border border-rose-200 dark:border-rose-800 bg-white dark:bg-[#24161c] text-sm" />
              <button type="submit" className="px-4 py-2 rounded-lg bg-gradient-to-r from-pink-500 to-sky-500 hover:from-pink-600 hover:to-sky-600 text-white text-sm font-medium shadow-sm">Create Project</button>
            </form>
            <div className="space-y-2">
              {projects.map((p) => (
                <div key={p.id} className="p-4 rounded-xl bg-white dark:bg-[#24161c] border border-rose-200 dark:border-rose-900/50">
                  <div className="font-semibold text-roseBrand-600">{p.name} <span className="text-xs text-slate-400">({p.slug})</span></div>
                  <div className="text-xs text-slate-500 mt-1">Status: {p.status} • Classification: {p.classification}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {(activeNav === "Workspace" || activeNav === "Issues") && (
          <div className="space-y-4">
            <form onSubmit={handleCreateRecord} className="space-y-2 p-4 rounded-xl bg-white dark:bg-[#24161c] border border-rose-200 dark:border-rose-900/50">
              <div className="flex flex-wrap gap-2">
                <select value={recProjectId} onChange={(e) => setRecProjectId(e.target.value)} className="px-3 py-2 rounded-lg border border-rose-200 dark:border-rose-800 bg-white dark:bg-[#24161c] text-sm">
                  <option value="">Select Project</option>
                  {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <select value={recCategory} onChange={(e) => setRecCategory(e.target.value)} className="px-3 py-2 rounded-lg border border-rose-200 dark:border-rose-800 bg-white dark:bg-[#24161c] text-sm">
                  {["requirement", "analysis", "proposal", "decision", "implementation", "test", "issue", "pending", "summary"].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <input value={recTitle} onChange={(e) => setRecTitle(e.target.value)} placeholder="Record title" className="flex-1 px-3 py-2 rounded-lg border border-rose-200 dark:border-rose-800 bg-white dark:bg-[#24161c] text-sm" />
              </div>
              <textarea value={recContent} onChange={(e) => setRecContent(e.target.value)} placeholder="Markdown notes..." rows={3} className="w-full px-3 py-2 rounded-lg border border-rose-200 dark:border-rose-800 bg-white dark:bg-[#24161c] text-sm" />
              <button type="submit" className="px-4 py-2 rounded-lg bg-gradient-to-r from-pink-500 to-sky-500 hover:from-pink-600 hover:to-sky-600 text-white text-sm font-medium shadow-sm">Save Record</button>
            </form>
            <div className="space-y-2">
              {records.filter((r) => activeNav !== "Issues" || r.category === "issue").map((r) => (
                <div key={r.id} className="p-3 rounded-xl bg-white dark:bg-[#24161c] border border-rose-200 dark:border-rose-900/50 text-sm">
                  <span className="font-semibold text-roseBrand-600">[{r.category}]</span> {r.title}
                  <span className="ml-2 text-xs text-slate-400">({r.classification})</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeNav === "Knowledge" && (
          <div className="space-y-4">
            <button onClick={handleGenerateSummary} className="px-4 py-2 rounded-lg bg-gradient-to-r from-pink-500 to-sky-500 hover:from-pink-600 hover:to-sky-600 text-white text-sm font-medium shadow-sm">
              Generate Today&apos;s Daily Summary
            </button>
            <div className="space-y-2">
              {summaries.map((s) => (
                <div key={s.id} className="p-4 rounded-xl bg-white dark:bg-[#24161c] border border-rose-200 dark:border-rose-900/50">
                  <div className="font-semibold text-roseBrand-600 mb-1">{s.summary_date}</div>
                  <pre className="text-xs whitespace-pre-wrap">{s.content_md}</pre>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeNav === "LinkedIn" && (
          <div className="space-y-4">
            <form onSubmit={handleGenerateDraft} className="flex gap-2">
              <input value={draftTitle} onChange={(e) => setDraftTitle(e.target.value)} placeholder="Draft topic/title..." className="flex-1 px-3 py-2 rounded-lg border border-rose-200 dark:border-rose-800 bg-white dark:bg-[#24161c] text-sm" />
              <button type="submit" className="px-4 py-2 rounded-lg bg-gradient-to-r from-pink-500 to-sky-500 hover:from-pink-600 hover:to-sky-600 text-white text-sm font-medium shadow-sm">Generate Draft</button>
            </form>
            <div className="space-y-2">
              {drafts.map((d) => (
                <div key={d.id} className="p-4 rounded-xl bg-white dark:bg-[#24161c] border border-rose-200 dark:border-rose-900/50">
                  <div className="font-semibold text-roseBrand-600">{d.title} <span className="text-xs text-slate-400">({d.status})</span></div>
                  <pre className="text-xs whitespace-pre-wrap mt-2">{d.draft_md}</pre>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
