"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import AuthGate, { AuthUser } from "@/components/AuthGate";
import CommandPalette from "@/components/CommandPalette";
import GovernanceView from "@/components/GovernanceView";
import ItineraryView from "@/components/ItineraryView";
import LinkedInView from "@/components/LinkedInView";
import MarkdownView from "@/components/MarkdownView";
import MdVisualizer from "@/components/MdVisualizer";
import PetGameView from "@/components/PetGameView";
import RegistryView from "@/components/RegistryView";
import TasksView from "@/components/TasksView";
import ApprovalQueue from "@/components/ApprovalQueue";
import InboxView from "@/components/InboxView";
import SikiMascot, { DEFAULT_MASCOT_PREFS, MascotPrefs } from "@/components/SikiMascot";
import { apiFetch, getAuthHeaders } from "@/lib/api";

const API_BASE = "";
const NAV_ITEMS = ["Dashboard", "Inbox", "Tasks", "Approvals", "Workspace", "Board", "Visualizer", "Itinerary", "Pet & Game", "Projects", "Registry", "Knowledge", "Issues", "LinkedIn", "Governance"];

type ContextLink = { label: string; url: string };
type Project = {
  id: string;
  slug: string;
  name: string;
  description?: string;
  status: string;
  classification: string;
  context_links?: ContextLink[];
};
type RecordItem = {
  id: string;
  project_id: string;
  category: string;
  title: string;
  content_md?: string;
  classification: string;
  actor_type?: string;
  occurred_at: string;
};
type SummaryItem = { id: string; project_id: string; summary_date: string; content_md: string };
type DraftItem = { id: string; project_id: string; title: string; draft_md: string; status: string };

function formatWibDateKey(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Jakarta",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "Unknown";
  }
}

function formatWibLabel(dateKey: string): string {
  const today = formatWibDateKey(new Date().toISOString());
  const yesterday = formatWibDateKey(new Date(Date.now() - 86_400_000).toISOString());
  if (dateKey === today) return "Hari Ini (WIB)";
  if (dateKey === yesterday) return "Kemarin (WIB)";
  try {
    const [y, m, d] = dateKey.split("-").map(Number);
    return new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Jakarta",
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(Date.UTC(y, m - 1, d, 12)));
  } catch {
    return dateKey;
  }
}

function formatWibTime(iso: string): string {
  try {
    return (
      new Intl.DateTimeFormat("id-ID", {
        timeZone: "Asia/Jakarta",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(new Date(iso)) + " WIB"
    );
  } catch {
    return "";
  }
}

function groupRecordsByWibDay(items: RecordItem[]): [string, RecordItem[]][] {
  const map = new Map<string, RecordItem[]>();
  for (const r of items) {
    const key = formatWibDateKey(r.occurred_at);
    const list = map.get(key) || [];
    list.push(r);
    map.set(key, list);
  }
  return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
}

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
  const [standupText, setStandupText] = useState("");
  const [searchQ, setSearchQ] = useState("");
  const [chatMessages, setChatMessages] = useState<{ role: "user" | "bot"; text: string }[]>([]);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [mascotPrefs, setMascotPrefs] = useState<MascotPrefs>(DEFAULT_MASCOT_PREFS);
  const [showCustomizer, setShowCustomizer] = useState(false);
  const cursorGlowRef = useRef<HTMLDivElement>(null);

  // Expanded markdown reader & view toggle state
  const [expandedRecordId, setExpandedRecordId] = useState<string | null>(null);
  const [workspaceView, setWorkspaceView] = useState<"timeline" | "table">("table");
  const [filterProjectId, setFilterProjectId] = useState("");
  const [filterCategory, setFilterCategory] = useState("");

  // Form states
  const [projSlug, setProjSlug] = useState("");
  const [projName, setProjName] = useState("");
  const [linkProjectId, setLinkProjectId] = useState<string | null>(null);
  const [linkLabel, setLinkLabel] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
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
      const pRes = await apiFetch(`${API_BASE}/api/v1/projects`);
      if (pRes.status === 401) {
        setUser(null);
        return;
      }
      const p = await pRes.json();
      setProjects(p.items || []);
      if (p.items?.length && !recProjectId) setRecProjectId(p.items[0].id);
      const rec = await apiFetch(`${API_BASE}/api/v1/records`).then((r) => r.json());
      setRecords(rec.items || []);
      const sum = await apiFetch(`${API_BASE}/api/v1/knowledge/daily-summary`).then((r) => r.json());
      setSummaries(sum.items || []);
      const dr = await apiFetch(`${API_BASE}/api/v1/linkedin/drafts`).then((r) => r.json());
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

  const updateMascotPrefs = (patch: Partial<MascotPrefs>) => {
    setMascotPrefs((prev) => {
      const next = { ...prev, ...patch };
      localStorage.setItem("siki_mascot_prefs", JSON.stringify(next));
      apiFetch(`${API_BASE}/api/v1/preferences`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mascot_prefs: next }),
      }).catch(() => {});
      return next;
    });
  };

  const downloadMarkdown = (filename: string, content: string) => {
    const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleLogout = () => {
    localStorage.removeItem("siki_user");
    localStorage.removeItem("siki_token");
    setUser(null);
  };

  if (!authChecked) return null;
  if (!user) return <AuthGate onSuccess={(u) => { setUser(u); setTimeout(loadAll, 50); }} />;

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

  const authHeaders = (extra: Record<string, string> = {}) => getAuthHeaders(extra);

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

  const handleAddProjectLink = async (project: Project, e: React.FormEvent) => {
    e.preventDefault();
    if (!linkLabel.trim() || !linkUrl.trim()) return notify("err", "Isi label dan URL link");
    const nextLinks = [...(project.context_links || []), { label: linkLabel.trim(), url: linkUrl.trim() }];
    const res = await fetch(`${API_BASE}/api/v1/projects/${project.id}/links`, {
      method: "PUT",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ context_links: nextLinks }),
    });
    if (!res.ok) return notify("err", "Gagal menyimpan quick link");
    setLinkLabel("");
    setLinkUrl("");
    setLinkProjectId(null);
    notify("ok", "Quick link ditambahkan!");
    loadAll();
  };

  const handleRemoveProjectLink = async (project: Project, idx: number) => {
    const nextLinks = (project.context_links || []).filter((_, i) => i !== idx);
    await fetch(`${API_BASE}/api/v1/projects/${project.id}/links`, {
      method: "PUT",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ context_links: nextLinks }),
    });
    notify("ok", "Quick link dihapus");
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
    setExpandedRecordId(null);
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
    if (!recProjectId) return notify("err", "Pilih project dulu di Workspace");
    const today = new Date().toISOString().slice(0, 10);
    await fetch(`${API_BASE}/api/v1/knowledge/daily-summary`, {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ project_id: recProjectId, summary_date: today }),
    });
    notify("ok", "Daily Summary dibuat!");
    loadAll();
  };

  const handleGenerateStandup = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/v1/knowledge/standup`, {
        method: "POST",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({}),
      }).then((r) => r.json());
      setStandupText(res.report_text || "");
      notify("ok", "Standup Report siap di-copy!");
    } catch {
      notify("err", "Gagal membuat Standup Report");
    }
  };

  const handleGenerateDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recProjectId || !draftTitle) return notify("err", "Isi topik/judul draft");
    await fetch(`${API_BASE}/api/v1/linkedin/drafts`, {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ project_id: recProjectId, title: draftTitle }),
    });
    setDraftTitle("");
    notify("ok", "Draft LinkedIn dibuat!");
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
        headers: authHeaders({ "Content-Type": "application/json" }),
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

  const renderSourceBadge = (actor?: string) =>
    actor === "trusted_agent" ? (
      <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-300 border border-sky-200/70 dark:border-sky-800/60 font-medium">
        🤖 MCP
      </span>
    ) : (
      <span className="text-[10px] px-2 py-0.5 rounded-full bg-pink-50 text-pink-600 dark:bg-pink-950/60 dark:text-pink-300 border border-pink-200/70 dark:border-pink-800/60 font-medium">
        👤 Manual
      </span>
    );

  const filteredRecords = records.filter((r) => {
    if (activeNav === "Issues" && r.category !== "issue") return false;
    if (filterProjectId && r.project_id !== filterProjectId) return false;
    if (filterCategory && r.category !== filterCategory) return false;
    return true;
  });
  const groupedRecords = groupRecordsByWibDay(filteredRecords);
  const projectNameById = (id: string) => projects.find((p) => p.id === id)?.name || "-";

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
          <div className="space-y-8 pt-4">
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

            {chatMessages.length > 0 && (
              <div className="max-w-2xl mx-auto space-y-2 max-h-72 overflow-y-auto pr-1">
                <div className="flex justify-end sticky top-0">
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

            <form
              onSubmit={handleSearch}
              className="max-w-2xl mx-auto flex gap-2 p-2 rounded-2xl bg-white/90 dark:bg-[#151722] border border-slate-200 dark:border-slate-800 shadow-lg shadow-slate-200/40 dark:shadow-none"
            >
              <input
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder={`Ask ${mascotPrefs.name} (e.g. "workflow n8n distributor id")...`}
                className="flex-1 px-3 py-2 bg-transparent text-sm focus:outline-none"
              />
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-sky-500 hover:from-pink-600 hover:to-sky-600 text-white text-sm font-medium transition"
              >
                Ask {mascotPrefs.name}
              </button>
            </form>

            <div className="flex flex-wrap justify-center gap-2">
              {[
                { label: "🎮 Main & Reminder", nav: "Pet & Game" },
                { label: "📄 Drop .md Visualizer", nav: "Visualizer" },
                { label: "✈️ Itinerary Liburan", nav: "Itinerary" },
                { label: "🗂️ Visual Board", nav: "Board" },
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

            {records.length > 0 && (
              <div className="max-w-2xl mx-auto space-y-2">
                <p className="text-xs font-medium text-slate-400 uppercase tracking-wider px-1">
                  Recent Activity (WIB)
                </p>
                {records.slice(0, 5).map((r) => {
                  const isOpen = expandedRecordId === r.id;
                  return (
                    <div
                      key={r.id}
                      className="rounded-xl bg-white/75 dark:bg-[#151722]/85 border border-slate-200/70 dark:border-slate-800/80 overflow-hidden"
                    >
                      <button
                        onClick={() => setExpandedRecordId(isOpen ? null : r.id)}
                        className="w-full px-4 py-3 text-sm flex items-center justify-between gap-2 text-left hover:bg-slate-50/60 dark:hover:bg-slate-800/40"
                      >
                        <div className="min-w-0">
                          <span className="text-xs font-semibold text-pink-500 dark:text-sky-400 mr-2">[{r.category}]</span>
                          <span className="font-medium">{r.title}</span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {renderSourceBadge(r.actor_type)}
                          <span className="text-[11px] text-slate-400 hidden sm:inline">{formatWibTime(r.occurred_at)}</span>
                        </div>
                      </button>
                      {isOpen && (
                        <div className="px-4 pb-4 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                          <MarkdownView content={r.content_md || "_Tidak ada detail Markdown._"} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeNav === "Projects" && (
          <div className="space-y-4">
            <form onSubmit={handleCreateProject} className="flex flex-wrap gap-2">
              <input value={projSlug} onChange={(e) => setProjSlug(e.target.value)} placeholder="slug (opsional, auto)" className={inputClass} />
              <input value={projName} onChange={(e) => setProjName(e.target.value)} placeholder="Project Name" className={`flex-1 ${inputClass}`} />
              <button type="submit" className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-sky-500 text-white text-sm font-medium">
                Create Project
              </button>
            </form>
            <div className="space-y-3">
              {projects.map((p) => (
                <div key={p.id} className="p-4 rounded-2xl bg-white/80 dark:bg-[#151722] border border-slate-200/80 dark:border-slate-800 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold text-pink-600 dark:text-sky-400">
                        {p.name} <span className="text-xs text-slate-400">({p.slug})</span>
                      </div>
                      {p.description && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{p.description}</p>}
                      <div className="text-xs text-slate-400 mt-1">
                        Status: {p.status} • Classification: {p.classification}
                      </div>
                    </div>
                    <button onClick={() => handleDeleteProject(p.id)} className="text-xs px-2.5 py-1 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40">
                      Delete
                    </button>
                  </div>

                  {/* Context Quick Links */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {(p.context_links || []).map((l, idx) => (
                      <div key={idx} className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 border border-sky-200/70 dark:border-sky-800">
                        <a href={l.url} target="_blank" rel="noreferrer" className="hover:underline">
                          🔗 {l.label}
                        </a>
                        <button onClick={() => handleRemoveProjectLink(p, idx)} className="ml-1 text-slate-400 hover:text-red-500" title="Remove link">
                          ×
                        </button>
                      </div>
                    ))}
                    <button
                      onClick={() => setLinkProjectId(linkProjectId === p.id ? null : p.id)}
                      className="text-xs px-2.5 py-1 rounded-full border border-dashed border-slate-300 dark:border-slate-700 text-slate-500 hover:border-pink-400"
                    >
                      + Add Link (Strata / n8n / Repo)
                    </button>
                  </div>

                  {linkProjectId === p.id && (
                    <form onSubmit={(e) => handleAddProjectLink(p, e)} className="flex flex-wrap gap-2 pt-1">
                      <input value={linkLabel} onChange={(e) => setLinkLabel(e.target.value)} placeholder="Label (e.g. Strata PRJ-0125)" className={inputClass} />
                      <input value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} placeholder="https://..." className={`flex-1 ${inputClass}`} />
                      <button type="submit" className="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-sky-500 text-white text-xs font-medium">
                        Save Link
                      </button>
                    </form>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeNav === "Pet & Game" && (
          <PetGameView
            prefs={mascotPrefs}
            onUpdatePrefs={updateMascotPrefs}
            pendingIssuesCount={records.filter((r) => r.category === "issue").length}
            notify={notify}
          />
        )}

        {activeNav === "Itinerary" && <ItineraryView notify={notify} />}

        {activeNav === "Visualizer" && (
          <MdVisualizer
            projects={projects.map((p) => ({ id: p.id, name: p.name }))}
            onSaveToWorkspace={async (projectId, title, contentMd) => {
              const res = await fetch(`${API_BASE}/api/v1/records`, {
                method: "POST",
                headers: authHeaders({ "Content-Type": "application/json" }),
                body: JSON.stringify({
                  project_id: projectId,
                  category: "analysis",
                  title,
                  content_md: contentMd,
                }),
              });
              if (!res.ok) return notify("err", "Gagal menyimpan ke Workspace");
              notify("ok", `"${title}" disimpan ke Workspace!`);
              loadAll();
            }}
          />
        )}

        {activeNav === "Board" && (
          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                title: "Issue / Kendala",
                accent: "text-rose-500",
                items: records.filter((r) => r.category === "issue"),
              },
              {
                title: "Pending / Rencana",
                accent: "text-amber-500",
                items: records.filter((r) => ["pending", "proposal", "requirement", "analysis"].includes(r.category)),
              },
              {
                title: "Selesai",
                accent: "text-emerald-500",
                items: records.filter((r) => ["implementation", "test", "decision", "summary"].includes(r.category)),
              },
            ].map((col) => (
              <div
                key={col.title}
                className="rounded-2xl bg-white/70 dark:bg-[#151722]/80 border border-slate-200/80 dark:border-slate-800 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h3 className={`text-xs font-bold uppercase tracking-wider ${col.accent}`}>{col.title}</h3>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">
                    {col.items.length}
                  </span>
                </div>
                <div className="space-y-2">
                  {col.items.length === 0 ? (
                    <p className="text-xs text-slate-400 py-4 text-center">Kosong</p>
                  ) : (
                    col.items.map((r) => (
                      <div
                        key={r.id}
                        onClick={() => {
                          setActiveNav("Workspace");
                          setExpandedRecordId(r.id);
                        }}
                        className="cursor-pointer p-3 rounded-xl bg-white dark:bg-[#11131d] border border-slate-200/70 dark:border-slate-800 hover:border-pink-400 transition space-y-1.5"
                      >
                        <p className="text-sm font-medium leading-snug">{r.title}</p>
                        <div className="flex items-center justify-between text-[11px] text-slate-400">
                          <span>{projectNameById(r.project_id)}</span>
                          {renderSourceBadge(r.actor_type)}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {(activeNav === "Workspace" || activeNav === "Issues") && (
          <div className="space-y-6">
            <form onSubmit={handleCreateRecord} className="space-y-3 p-5 rounded-2xl bg-white/80 dark:bg-[#151722] border border-slate-200/80 dark:border-slate-800">
              <div className="flex flex-wrap gap-2">
                <select value={recProjectId} onChange={(e) => setRecProjectId(e.target.value)} className={inputClass}>
                  <option value="">Select Project</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
                <select value={recCategory} onChange={(e) => setRecCategory(e.target.value)} className={inputClass}>
                  {["requirement", "correction", "analysis", "proposal", "decision", "implementation", "test", "issue", "pending", "summary"].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <input value={recTitle} onChange={(e) => setRecTitle(e.target.value)} placeholder="Record title" className={`flex-1 ${inputClass}`} />
              </div>
              <textarea value={recContent} onChange={(e) => setRecContent(e.target.value)} placeholder="Markdown notes... (mendukung ## Heading, **bold**, `code`, - bullet)" rows={3} className={`w-full ${inputClass}`} />
              <button type="submit" className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-sky-500 text-white text-sm font-medium">
                Save Record
              </button>
            </form>

            {/* Toolbar: Filter & Timeline/Table Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                <select value={filterProjectId} onChange={(e) => setFilterProjectId(e.target.value)} className={`text-xs ${inputClass}`}>
                  <option value="">All Projects</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
                {activeNav === "Workspace" && (
                  <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className={`text-xs ${inputClass}`}>
                    <option value="">All Categories</option>
                    {["requirement", "correction", "analysis", "proposal", "decision", "implementation", "test", "issue", "pending", "summary"].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                )}
              </div>
              <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-[#151722] p-0.5 text-xs">
                <button
                  onClick={() => setWorkspaceView("table")}
                  className={`px-3 py-1 rounded-lg font-medium transition ${
                    workspaceView === "table" ? "bg-gradient-to-r from-pink-500 to-sky-500 text-white" : "text-slate-500"
                  }`}
                >
                  📊 Table
                </button>
                <button
                  onClick={() => setWorkspaceView("timeline")}
                  className={`px-3 py-1 rounded-lg font-medium transition ${
                    workspaceView === "timeline" ? "bg-gradient-to-r from-pink-500 to-sky-500 text-white" : "text-slate-500"
                  }`}
                >
                  ⏰ Timeline
                </button>
              </div>
            </div>

            {workspaceView === "table" ? (
              <div className="overflow-x-auto rounded-2xl bg-white/85 dark:bg-[#151722] border border-slate-200/80 dark:border-slate-800">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gradient-to-r from-pink-50 to-sky-50 dark:from-pink-950/30 dark:to-sky-950/30 text-xs text-slate-600 dark:text-slate-300">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Waktu (WIB)</th>
                      <th className="px-4 py-3 font-semibold">Project</th>
                      <th className="px-4 py-3 font-semibold">Kategori</th>
                      <th className="px-4 py-3 font-semibold">Judul</th>
                      <th className="px-4 py-3 font-semibold">Sumber</th>
                      <th className="px-4 py-3 font-semibold text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                    {filteredRecords.map((r) => {
                      const isOpen = expandedRecordId === r.id;
                      return (
                        <>
                          <tr key={r.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                            <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">{formatWibTime(r.occurred_at)}</td>
                            <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">{projectNameById(r.project_id)}</td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <span className="text-xs font-semibold text-pink-500 dark:text-sky-400">{r.category}</span>
                            </td>
                            <td className="px-4 py-3">
                              <button onClick={() => setExpandedRecordId(isOpen ? null : r.id)} className="text-left font-medium hover:underline">
                                {r.title}
                              </button>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">{renderSourceBadge(r.actor_type)}</td>
                            <td className="px-4 py-3 text-right whitespace-nowrap space-x-1">
                              <button onClick={() => startEditRecord(r)} className="text-xs px-2 py-1 rounded-lg text-sky-600 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/40">
                                Edit
                              </button>
                              <button onClick={() => handleDeleteRecord(r.id)} className="text-xs px-2 py-1 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40">
                                Delete
                              </button>
                            </td>
                          </tr>
                          {isOpen && (
                            <tr key={`${r.id}-exp`} className="bg-slate-50/60 dark:bg-[#11131d]">
                              <td colSpan={6} className="px-5 py-4">
                                <MarkdownView content={r.content_md || "_Tidak ada detail Markdown._"} />
                              </td>
                            </tr>
                          )}
                          {editingRecordId === r.id && (
                            <tr key={`${r.id}-edit`} className="bg-slate-50/60 dark:bg-[#11131d]">
                              <td colSpan={6} className="px-5 py-4 space-y-2">
                                <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className={`w-full ${inputClass}`} />
                                <textarea value={editContent} onChange={(e) => setEditContent(e.target.value)} rows={5} className={`w-full ${inputClass}`} />
                                <div className="flex gap-2">
                                  <button onClick={() => handleUpdateRecord(r.id)} className="px-3 py-1 rounded-lg bg-gradient-to-r from-pink-500 to-sky-500 text-white text-xs">Save</button>
                                  <button onClick={() => setEditingRecordId(null)} className="px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs">Cancel</button>
                                </div>
                              </td>
                            </tr>
                          )}
                        </>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
            /* WIB Timeline Grouped Records */
            <div className="space-y-5">
              {groupedRecords.map(([dateKey, items]) => (
                <div key={dateKey} className="space-y-2">
                  <div className="flex items-center gap-2 px-1">
                    <span className="text-xs font-semibold text-pink-500 dark:text-sky-400">{formatWibLabel(dateKey)}</span>
                    <span className="text-[11px] text-slate-400">({items.length} records)</span>
                  </div>
                  {items.map((r) => {
                    const isOpen = expandedRecordId === r.id;
                    return (
                      <div key={r.id} className="rounded-xl bg-white/80 dark:bg-[#151722] border border-slate-200/80 dark:border-slate-800 text-sm overflow-hidden">
                        {editingRecordId === r.id ? (
                          <div className="p-4 space-y-2">
                            <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className={`w-full ${inputClass}`} />
                            <textarea value={editContent} onChange={(e) => setEditContent(e.target.value)} rows={5} className={`w-full ${inputClass}`} />
                            <div className="flex gap-2">
                              <button onClick={() => handleUpdateRecord(r.id)} className="px-3 py-1 rounded-lg bg-gradient-to-r from-pink-500 to-sky-500 text-white text-xs">Save</button>
                              <button onClick={() => setEditingRecordId(null)} className="px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs">Cancel</button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="px-4 py-3 flex items-center justify-between gap-2">
                              <button
                                onClick={() => setExpandedRecordId(isOpen ? null : r.id)}
                                className="flex-1 text-left min-w-0 hover:opacity-80"
                              >
                                <span className="font-semibold text-pink-500 dark:text-sky-400 mr-2">[{r.category}]</span>
                                <span className="font-medium">{r.title}</span>
                                <span className="ml-2 text-xs text-slate-400">{isOpen ? "▲" : "▼"}</span>
                              </button>
                              <div className="flex items-center gap-1.5 shrink-0">
                                {renderSourceBadge(r.actor_type)}
                                <span className="text-[11px] text-slate-400 hidden sm:inline">{formatWibTime(r.occurred_at)}</span>
                                <button onClick={() => startEditRecord(r)} className="text-xs px-2 py-1 rounded-lg text-sky-600 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/40">
                                  Edit
                                </button>
                                <button onClick={() => handleDeleteRecord(r.id)} className="text-xs px-2 py-1 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40">
                                  Delete
                                </button>
                              </div>
                            </div>
                            {isOpen && (
                              <div className="px-4 pb-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-[#11131d]">
                                <MarkdownView content={r.content_md || "_Tidak ada detail Markdown._"} />
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
            )}
          </div>
        )}

        {activeNav === "Knowledge" && (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2">
              <button onClick={handleGenerateStandup} className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-sky-500 text-white text-sm font-medium">
                📋 Generate Standup Report (WA / Email / Strata)
              </button>
              <button onClick={handleGenerateSummary} className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-[#151722] text-sm font-medium hover:border-pink-400">
                Generate Today&apos;s Daily Summary
              </button>
            </div>

            {standupText && (
              <div className="p-4 rounded-2xl bg-white/85 dark:bg-[#151722] border border-pink-200/70 dark:border-sky-900/60 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-pink-500 dark:text-sky-400">Standup Report Siap Paste</span>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(standupText);
                        notify("ok", "Standup Report disalin ke clipboard!");
                      }}
                      className="text-xs px-3 py-1 rounded-lg bg-gradient-to-r from-pink-500 to-sky-500 text-white"
                    >
                      📋 Copy
                    </button>
                    <button
                      onClick={() => downloadMarkdown("standup-report.md", standupText)}
                      className="text-xs px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700"
                    >
                      ⬇ .md
                    </button>
                  </div>
                </div>
                <pre className="text-xs whitespace-pre-wrap text-slate-700 dark:text-slate-300">{standupText}</pre>
              </div>
            )}

            <div className="space-y-3">
              {summaries.map((s) => (
                <div key={s.id} className="p-4 rounded-2xl bg-white/80 dark:bg-[#151722] border border-slate-200/80 dark:border-slate-800 space-y-2">
                  <div className="font-semibold text-pink-500 dark:text-sky-400">{s.summary_date}</div>
                  <MarkdownView content={s.content_md} />
                </div>
              ))}
            </div>
          </div>
        )}

        {activeNav === "Inbox" && <InboxView onToast={notify} />}
{activeNav === "Tasks" && <TasksView onToast={notify} />}
{activeNav === "Approvals" && <ApprovalQueue onToast={notify} />}
{activeNav === "Registry" && (
          <RegistryView projects={projects.map((p) => ({ id: p.id, name: p.name }))} notify={notify} />
        )}

        {activeNav === "Governance" && (
          <GovernanceView projects={projects.map((p) => ({ id: p.id, name: p.name }))} notify={notify} />
        )}

        {activeNav === "LinkedIn" && (
          <LinkedInView drafts={drafts} projectId={recProjectId} onReload={loadAll} notify={notify} />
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
          { id: "standup", label: "Generate Standup Report", hint: "Knowledge", run: () => { setActiveNav("Knowledge"); handleGenerateStandup(); } },
          { id: "toggle-theme", label: darkMode ? "Switch to Light Mode" : "Switch to Dark Mode", hint: "Theme", run: toggleTheme },
          { id: "refresh", label: "Refresh SIKI Data", hint: "Sync", run: loadAll },
          { id: "customize", label: `Customize ${mascotPrefs.name}`, hint: "Mascot", run: () => { setActiveNav("Dashboard"); setShowCustomizer(true); } },
          ...projects.map((p) => ({
            id: `proj-${p.id}`,
            label: `Project: ${p.name}`,
            hint: p.slug,
            run: () => { setFilterProjectId(p.id); setActiveNav("Workspace"); },
          })),
          ...records.slice(0, 10).map((r) => ({
            id: `rec-${r.id}`,
            label: `Record: ${r.title}`,
            hint: r.category,
            run: () => { setExpandedRecordId(r.id); setActiveNav("Workspace"); },
          })),
        ]}
      />
    </div>
  );
}
