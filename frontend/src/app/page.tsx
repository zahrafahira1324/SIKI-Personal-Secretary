"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import AuthGate, { AuthUser } from "@/components/AuthGate";
import CommandPalette from "@/components/CommandPalette";
import SikiMascot, { DEFAULT_MASCOT_PREFS, MascotPrefs } from "@/components/SikiMascot";

const API_BASE = "";
const NAV_ITEMS = ["Dashboard", "Workspace", "Projects", "Knowledge", "Issues", "LinkedIn"];

type Project = { id: string; slug: string; name: string; description?: string; status: string; classification: string };
type RecordItem = { id: string; project_id: string; category: string; title: string; content_md?: string; classification: string; occurred_at: string };
type SummaryItem = { id: string; project_id: string; summary_date: string; content_md: string };
type DraftItem = { id: string; project_id: string; title: string; draft_md: string; status: string };

export default function HomePage() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [activeNav, setActiveNav] = useState("Dashboard");
  const [health, setHealth] = useState<string>("checking...");
  const [projects, setProjects] = useState<Project[]>([]);
  const [records, setRecords] = useState<RecordItem[]>([]);
  const [summaries, setSummaries] = useState<SummaryItem[]>([]);
  const [drafts, setDrafts] = useState<DraftItem[]>([]);
  const [searchQ, setSearchQ] = useState("");
  const [searchResults, setSearchResults] = useState<RecordItem[]>([]);
  const [chatMessages, setChatMessages] = useState<{ role: "user" | "bot"; text: string }[]>([]);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [mascotPrefs, setMascotPrefs] = useState<MascotPrefs>(DEFAULT_MASCOT_PREFS);
  const [showCustomizer, setShowCustomizer] = useState(false);
  const cursorGlowRef = useRef<HTMLDivElement>(null);

  // Form states
  const [projSlug, setProjSlug] = useState("");
  const [projName, setProjName] = useState("");
  const [recProjectId, setRecProjectId] = useState("");
  const [recCategory, setRecCategory] = useState("implementation");
  const [recTitle, setRecTitle] = useState("");
  const [recContent, setRecContent] = useState("");
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [draftTitle, setDraftTitle] = useState("");

  useEffect(() => {
    if (!user || !cursorGlowRef.current) return;
    const xTo = gsap.quickTo(cursorGlowRef.current, "x", { duration: 0.45, ease: "power3.out" });
    const yTo = gsap.quickTo(cursorGlowRef.current, "y", { duration: 0.45, ease: "power3.out" });
    const onMove = (e: MouseEvent) => {
      xTo(e.clientX - 160);
      yTo(e.clientY - 160);
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [user]);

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
    const savedMascot = localStorage.getItem("siki_mascot_prefs");
    if (savedMascot) {
      try {
        setMascotPrefs(JSON.parse(savedMascot));
      } catch {
        // ignore
      }
    }
    setAuthChecked(true);
    loadAll();
  }, []);

  const updateMascotPrefs = (patch: Partial<MascotPrefs>) => {
    setMascotPrefs((prev) => {
      const next = { ...prev, ...patch };
      localStorage.setItem("siki_mascot_prefs", JSON.stringify(next));
      return next;
    });
  };

  const handleLogout = () => {
    localStorage.removeItem("siki_user");
    localStorage.removeItem("siki_token");
    setUser(null);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setCmdOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (!authChecked) return null;
  if (!user) return <AuthGate onSuccess={(u) => setUser(u)} />;

  const toggleTheme = () => {
    setDarkMode((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      return next;
    });
  };

  const notify = (type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  const authHeaders = (extra: Record<string, string> = {}) => ({
    ...extra,
    ...(user?.id ? { "X-User-Id": user.id } : {}),
  });

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projName.trim()) return notify("err", "Nama project wajib diisi");
    const finalSlug =
      projSlug.trim() ||
      projName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    const res = await fetch(`${API_BASE}/api/v1/projects`, {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ slug: finalSlug, name: projName.trim() }),
    });
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      return notify("err", d.detail || "Gagal membuat project");
    }
    setProjSlug("");
    setProjName("");
    notify("ok", "Project berhasil dibuat!");
    loadAll();
  };

  const handleDeleteProject = async (id: string) => {
    await fetch(`${API_BASE}/api/v1/projects/${id}`, { method: "DELETE", headers: authHeaders() });
    notify("ok", "Project dihapus");
    loadAll();
  };

  const handleCreateRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recProjectId || !recTitle || !recContent) return notify("err", "Lengkapi project, judul, dan catatan");
    const res = await fetch(`${API_BASE}/api/v1/records`, {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ project_id: recProjectId, category: recCategory, title: recTitle, content_md: recContent }),
    });
    if (!res.ok) return notify("err", "Gagal menyimpan record");
    setRecTitle("");
    setRecContent("");
    notify("ok", "Record tersimpan!");
    loadAll();
  };

  const handleDeleteRecord = async (id: string) => {
    await fetch(`${API_BASE}/api/v1/records/${id}`, { method: "DELETE", headers: authHeaders() });
    notify("ok", "Record dihapus");
    loadAll();
  };

  const startEditRecord = (r: RecordItem) => {
    setEditingRecordId(r.id);
    setEditTitle(r.title);
    setEditContent(r.content_md || "");
  };

  const handleUpdateRecord = async (id: string) => {
    const res = await fetch(`${API_BASE}/api/v1/records/${id}`, {
      method: "PUT",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ title: editTitle, content_md: editContent }),
    });
    if (!res.ok) return notify("err", "Gagal memperbarui record");
    setEditingRecordId(null);
    notify("ok", "Record diperbarui!");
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
    const q = searchQ.trim();
    if (!q) return;
    setChatMessages((prev) => [...prev, { role: "user", text: q }]);
    setSearchQ("");
    try {
      const res = await fetch(`${API_BASE}/api/v1/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: q,
          mascot_name: mascotPrefs.name,
          personality: mascotPrefs.personality,
        }),
      }).then((r) => r.json());
      setChatMessages((prev) => [...prev, { role: "bot", text: res.reply || "..." }]);
    } catch {
      setChatMessages((prev) => [...prev, { role: "bot", text: "Backend sedang offline." }]);
    }
  };

  const inputClass =
    "px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#151722] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-pink-400/60";

  return (
    <div className="relative min-h-screen flex overflow-hidden bg-[#f8fafc] dark:bg-[#0d0e14] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <div
        ref={cursorGlowRef}
        className="pointer-events-none fixed top-0 left-0 w-80 h-80 rounded-full bg-gradient-to-r from-pink-400/20 to-sky-400/20 dark:from-pink-500/15 dark:to-sky-500/15 blur-3xl z-0"
      />

      <aside
        className={`${
          sidebarOpen ? "w-60" : "w-16"
        } hidden md:flex relative z-10 transition-all duration-200 border-r border-slate-200/80 dark:border-slate-800/80 bg-white/75 dark:bg-[#12131c]/90 backdrop-blur-xl flex-col justify-between p-3`}
      >
        <div>
          <div className="flex items-center justify-between mb-6 px-1">
            {sidebarOpen && (
              <span className="font-bold text-lg bg-gradient-to-r from-pink-500 to-sky-500 bg-clip-text text-transparent">
                SIKI
              </span>
            )}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="px-2 py-1 text-xs rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {sidebarOpen ? "«" : "»"}
            </button>
          </div>
          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item}
                onClick={() => setActiveNav(item)}
                className={`w-full text-left px-3 py-2 rounded-xl text-sm font-medium transition ${
                  activeNav === item
                    ? "bg-gradient-to-r from-pink-500 to-sky-500 text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60"
                }`}
              >
                {sidebarOpen ? item : item[0]}
              </button>
            ))}
          </nav>
        </div>

        <div className="space-y-2">
          <button
            onClick={toggleTheme}
            className="w-full px-3 py-2 rounded-xl text-xs border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60"
          >
            {sidebarOpen ? (darkMode ? "☀ Light Mode" : "🌙 Dark Mode") : darkMode ? "☀" : "🌙"}
          </button>
          <button
            onClick={handleLogout}
            className="w-full px-3 py-2 rounded-xl text-xs border border-slate-200 dark:border-slate-800 text-pink-600 dark:text-pink-400 hover:bg-pink-50 dark:hover:bg-pink-950/30"
          >
            {sidebarOpen ? `Logout (${user.username})` : "⏻"}
          </button>
        </div>
      </aside>

      <main className="relative z-10 flex-1 p-4 sm:p-6 md:p-10 max-w-5xl mx-auto w-full space-y-6 md:space-y-8">
        <header className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-sm"
              aria-label="Toggle mobile menu"
            >
              ☰
            </button>
            <h1 className="text-lg sm:text-xl font-semibold bg-gradient-to-r from-pink-500 to-sky-500 bg-clip-text text-transparent">
              {activeNav}
            </h1>
            <span className="hidden sm:inline-block text-[11px] px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
              {health}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCmdOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-300 hover:border-pink-400"
            >
              <span>⌘</span> Quick Jump <kbd className="text-[10px] opacity-70">Ctrl+K</kbd>
            </button>
            <button
              onClick={toggleTheme}
              className="md:hidden text-xs px-2.5 py-1.5 rounded-full border border-slate-200 dark:border-slate-800"
            >
              {darkMode ? "☀" : "🌙"}
            </button>
            <button
              onClick={loadAll}
              className="text-xs px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Refresh
            </button>
          </div>
        </header>

        {mobileMenuOpen && (
          <div className="md:hidden p-3 rounded-2xl bg-white/95 dark:bg-[#151722] border border-slate-200 dark:border-slate-800 shadow-lg space-y-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item}
                onClick={() => {
                  setActiveNav(item);
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left px-3 py-2 rounded-xl text-sm font-medium ${
                  activeNav === item
                    ? "bg-gradient-to-r from-pink-500 to-sky-500 text-white"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                {item}
              </button>
            ))}
            <button
              onClick={handleLogout}
              className="w-full text-left px-3 py-2 rounded-xl text-xs text-pink-600 dark:text-pink-400"
            >
              Logout ({user.username})
            </button>
          </div>
        )}

        {toast && (
          <div
            className={`px-4 py-2.5 rounded-xl text-xs font-medium ${
              toast.type === "ok"
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800"
                : "bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800"
            }`}
          >
            {toast.text}
          </div>
        )}

        {activeNav === "Dashboard" && (
          <div className="space-y-8 pt-6">
            <div className="text-center space-y-2">
              <div className="flex flex-col items-center">
                <SikiMascot size={115} prefs={mascotPrefs} onClick={() => setShowCustomizer(!showCustomizer)} />
                <button
                  onClick={() => setShowCustomizer(!showCustomizer)}
                  className="text-[11px] px-3 py-1 rounded-full bg-white/80 dark:bg-[#151722] border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-300 hover:border-pink-400 transition"
                >
                  ✨ Customize {mascotPrefs.name} ({mascotPrefs.personality})
                </button>
              </div>
              {showCustomizer && (
                <div className="max-w-lg mx-auto p-4 rounded-2xl bg-white/90 dark:bg-[#151722] border border-pink-200 dark:border-slate-800 shadow-lg text-left space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] text-slate-500">Mascot Name</label>
                      <input
                        value={mascotPrefs.name}
                        onChange={(e) => updateMascotPrefs({ name: e.target.value })}
                        className={`w-full mt-1 ${inputClass}`}
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-500">Personality</label>
                      <select
                        value={mascotPrefs.personality}
                        onChange={(e) => updateMascotPrefs({ personality: e.target.value as MascotPrefs["personality"] })}
                        className={`w-full mt-1 ${inputClass}`}
                      >
                        {["Cheerful", "Calm", "Genius", "Sassy"].map((p) => (
                          <option key={p} value={p}>{p}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-500">Headwear</label>
                      <select
                        value={mascotPrefs.headwear}
                        onChange={(e) => updateMascotPrefs({ headwear: e.target.value as MascotPrefs["headwear"] })}
                        className={`w-full mt-1 ${inputClass}`}
                      >
                        <option value="none">None</option>
                        <option value="ribbon">Pink Ribbon</option>
                        <option value="crown">Gold Crown</option>
                        <option value="cat_ears">Cat Ears</option>
                        <option value="beret">Sky Beret</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-500">Outfit</label>
                      <select
                        value={mascotPrefs.outfit}
                        onChange={(e) => updateMascotPrefs({ outfit: e.target.value as MascotPrefs["outfit"] })}
                        className={`w-full mt-1 ${inputClass}`}
                      >
                        <option value="none">None</option>
                        <option value="bowtie">Bowtie</option>
                        <option value="scarf">Cozy Scarf</option>
                        <option value="hoodie">Sky Hoodie</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
                What are we working on,{" "}
                <span className="bg-gradient-to-r from-pink-500 to-sky-500 bg-clip-text text-transparent">
                  {user.username}
                </span>
                ?
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {projects.length} projects • {records.length} records • {drafts.length} LinkedIn drafts
              </p>
            </div>

            <form onSubmit={handleSearch} className="max-w-2xl mx-auto flex gap-2 p-2 rounded-2xl bg-white/90 dark:bg-[#151722] border border-slate-200 dark:border-slate-800 shadow-lg shadow-slate-200/40 dark:shadow-none">
              <input
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder={`Ask ${mascotPrefs.name} about your projects & records...`}
                className="flex-1 px-3 py-2 bg-transparent text-sm focus:outline-none"
              />
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-sky-500 hover:from-pink-600 hover:to-sky-600 text-white text-sm font-medium transition"
              >
                Ask {mascotPrefs.name}
              </button>
            </form>

            {chatMessages.length > 0 && (
              <div className="max-w-2xl mx-auto space-y-2">
                <div className="flex justify-end">
                  <button onClick={() => setChatMessages([])} className="text-[11px] text-slate-400 hover:text-pink-500">
                    Clear chat
                  </button>
                </div>
                {chatMessages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`px-4 py-3 rounded-2xl text-sm whitespace-pre-wrap ${
                      m.role === "user"
                        ? "ml-12 bg-gradient-to-r from-pink-500 to-sky-500 text-white"
                        : "mr-12 bg-white/85 dark:bg-[#151722] border border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    {m.text}
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap justify-center gap-2">
              {[
                { label: "+ New Record", nav: "Workspace" },
                { label: "+ New Project", nav: "Projects" },
                { label: "Daily Summary", nav: "Knowledge" },
                { label: "LinkedIn Draft", nav: "LinkedIn" },
              ].map((chip) => (
                <button
                  key={chip.label}
                  onClick={() => setActiveNav(chip.nav)}
                  className="px-4 py-1.5 rounded-full text-xs font-medium border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-[#151722] hover:border-pink-400 dark:hover:border-sky-500 transition"
                >
                  {chip.label}
                </button>
              ))}
            </div>

            {(searchResults.length > 0 ? searchResults : records.slice(0, 5)).length > 0 && (
              <div className="max-w-2xl mx-auto space-y-2">
                <p className="text-xs font-medium text-slate-400 uppercase tracking-wider px-1">
                  {searchResults.length > 0 ? "Search Results" : "Recent Activity"}
                </p>
                {(searchResults.length > 0 ? searchResults : records.slice(0, 5)).map((r) => (
                  <div
                    key={r.id}
                    className="px-4 py-3 rounded-xl bg-white/70 dark:bg-[#151722]/80 border border-slate-200/70 dark:border-slate-800/80 text-sm flex items-center justify-between"
                  >
                    <div>
                      <span className="text-xs font-semibold text-pink-500 dark:text-sky-400 mr-2">[{r.category}]</span>
                      <span>{r.title}</span>
                    </div>
                    <span className="text-[11px] text-slate-400">{r.classification}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeNav === "Projects" && (
          <div className="space-y-4">
            <form onSubmit={handleCreateProject} className="flex flex-wrap gap-2">
              <input value={projSlug} onChange={(e) => setProjSlug(e.target.value)} placeholder="slug (e.g. siki)" className={inputClass} />
              <input value={projName} onChange={(e) => setProjName(e.target.value)} placeholder="Project Name" className={`flex-1 ${inputClass}`} />
              <button type="submit" className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-sky-500 text-white text-sm font-medium">
                Create Project
              </button>
            </form>
            <div className="space-y-2">
              {projects.map((p) => (
                <div key={p.id} className="p-4 rounded-2xl bg-white/80 dark:bg-[#151722] border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-semibold text-pink-600 dark:text-sky-400">
                      {p.name} <span className="text-xs text-slate-400">({p.slug})</span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Status: {p.status} • Classification: {p.classification}
                    </div>
                  </div>
                  <button onClick={() => handleDeleteProject(p.id)} className="text-xs px-2.5 py-1 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40">
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {(activeNav === "Workspace" || activeNav === "Issues") && (
          <div className="space-y-4">
            <form onSubmit={handleCreateRecord} className="space-y-3 p-5 rounded-2xl bg-white/80 dark:bg-[#151722] border border-slate-200/80 dark:border-slate-800">
              <div className="flex flex-wrap gap-2">
                <select value={recProjectId} onChange={(e) => setRecProjectId(e.target.value)} className={inputClass}>
                  <option value="">Select Project</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
                <select value={recCategory} onChange={(e) => setRecCategory(e.target.value)} className={inputClass}>
                  {["requirement", "analysis", "proposal", "decision", "implementation", "test", "issue", "pending", "summary"].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <input value={recTitle} onChange={(e) => setRecTitle(e.target.value)} placeholder="Record title" className={`flex-1 ${inputClass}`} />
              </div>
              <textarea value={recContent} onChange={(e) => setRecContent(e.target.value)} placeholder="Markdown notes..." rows={3} className={`w-full ${inputClass}`} />
              <button type="submit" className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-sky-500 text-white text-sm font-medium">
                Save Record
              </button>
            </form>
            <div className="space-y-2">
              {records
                .filter((r) => activeNav !== "Issues" || r.category === "issue")
                .map((r) => (
                  <div key={r.id} className="px-4 py-3 rounded-xl bg-white/80 dark:bg-[#151722] border border-slate-200/80 dark:border-slate-800 text-sm space-y-2">
                    {editingRecordId === r.id ? (
                      <div className="space-y-2">
                        <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className={`w-full ${inputClass}`} />
                        <textarea value={editContent} onChange={(e) => setEditContent(e.target.value)} rows={3} className={`w-full ${inputClass}`} />
                        <div className="flex gap-2">
                          <button onClick={() => handleUpdateRecord(r.id)} className="px-3 py-1 rounded-lg bg-gradient-to-r from-pink-500 to-sky-500 text-white text-xs">Save</button>
                          <button onClick={() => setEditingRecordId(null)} className="px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs">Cancel</button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <span className="font-semibold text-pink-500 dark:text-sky-400">[{r.category}]</span> {r.title}
                          <span className="ml-2 text-xs text-slate-400">({r.classification})</span>
                        </div>
                        <div className="flex gap-1">
                          <button onClick={() => startEditRecord(r)} className="text-xs px-2 py-1 rounded-lg text-sky-600 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/40">
                            Edit
                          </button>
                          <button onClick={() => handleDeleteRecord(r.id)} className="text-xs px-2 py-1 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40">
                            Delete
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </div>
        )}

        {activeNav === "Knowledge" && (
          <div className="space-y-4">
            <button onClick={handleGenerateSummary} className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-sky-500 text-white text-sm font-medium">
              Generate Today&apos;s Daily Summary
            </button>
            <div className="space-y-2">
              {summaries.map((s) => (
                <div key={s.id} className="p-4 rounded-2xl bg-white/80 dark:bg-[#151722] border border-slate-200/80 dark:border-slate-800">
                  <div className="font-semibold text-pink-500 dark:text-sky-400 mb-1">{s.summary_date}</div>
                  <pre className="text-xs whitespace-pre-wrap text-slate-700 dark:text-slate-300">{s.content_md}</pre>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeNav === "LinkedIn" && (
          <div className="space-y-4">
            <form onSubmit={handleGenerateDraft} className="flex gap-2">
              <input value={draftTitle} onChange={(e) => setDraftTitle(e.target.value)} placeholder="Draft topic/title..." className={`flex-1 ${inputClass}`} />
              <button type="submit" className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-sky-500 text-white text-sm font-medium">
                Generate Draft
              </button>
            </form>
            <div className="space-y-2">
              {drafts.map((d) => (
                <div key={d.id} className="p-4 rounded-2xl bg-white/80 dark:bg-[#151722] border border-slate-200/80 dark:border-slate-800">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-semibold text-pink-500 dark:text-sky-400">
                      {d.title} <span className="text-xs text-slate-400">({d.status})</span>
                    </div>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(d.draft_md);
                        notify("ok", "Draft disalin ke clipboard!");
                      }}
                      className="text-xs px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-pink-400"
                    >
                      📋 Copy
                    </button>
                  </div>
                  <pre className="text-xs whitespace-pre-wrap mt-2 text-slate-700 dark:text-slate-300">{d.draft_md}</pre>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        actions={[
          ...NAV_ITEMS.map((item) => ({
            id: `nav-${item}`,
            label: `Go to ${item}`,
            hint: "Navigation",
            run: () => setActiveNav(item),
          })),
          { id: "toggle-theme", label: darkMode ? "Switch to Light Mode" : "Switch to Dark Mode", hint: "Theme", run: toggleTheme },
          { id: "refresh", label: "Refresh SIKI Data", hint: "Sync", run: loadAll },
          { id: "customize", label: `Customize ${mascotPrefs.name}`, hint: "Mascot", run: () => { setActiveNav("Dashboard"); setShowCustomizer(true); } },
        ]}
      />
    </div>
  );
}
