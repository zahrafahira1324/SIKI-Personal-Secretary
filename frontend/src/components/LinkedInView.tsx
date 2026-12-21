"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/api";

type DraftItem = { id: string; project_id: string; title: string; draft_md: string; status: string };

export default function LinkedInView({
  drafts,
  projectId,
  onReload,
  notify,
}: {
  drafts: DraftItem[];
  projectId: string;
  onReload: () => void;
  notify: (type: "ok" | "err", text: string) => void;
}) {
  const [draftTitle, setDraftTitle] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editBody, setEditBody] = useState("");

  const inputClass =
    "px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#151722] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-400/60";

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectId || !draftTitle.trim()) return notify("err", "Isi topik/judul draft dan pastikan ada project");
    const res = await apiFetch("/api/v1/linkedin/drafts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ project_id: projectId, title: draftTitle.trim() }),
    });
    if (!res.ok) return notify("err", "Gagal membuat draft");
    setDraftTitle("");
    notify("ok", "Draft LinkedIn dibuat!");
    onReload();
  };

  const handleUpdate = async (id: string, patch: Partial<DraftItem>) => {
    const res = await apiFetch(`/api/v1/linkedin/drafts/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (!res.ok) return notify("err", "Gagal memperbarui draft");
    setEditingId(null);
    notify("ok", "Draft diperbarui!");
    onReload();
  };

  const handleDelete = async (id: string) => {
    const res = await apiFetch(`/api/v1/linkedin/drafts/${id}`, { method: "DELETE" });
    if (!res.ok) return notify("err", "Gagal menghapus draft");
    notify("ok", "Draft dihapus");
    onReload();
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleGenerate} className="flex flex-wrap gap-2">
        <input value={draftTitle} onChange={(e) => setDraftTitle(e.target.value)} placeholder="Draft topic/title..." className={`flex-1 ${inputClass}`} />
        <button type="submit" className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-sky-500 text-white text-sm font-medium">
          Generate Draft
        </button>
      </form>
      <div className="space-y-3">
        {drafts.map((d) => (
          <div key={d.id} className="p-4 rounded-2xl bg-white/80 dark:bg-[#151722] border border-slate-200/80 dark:border-slate-800 space-y-2">
            {editingId === d.id ? (
              <div className="space-y-2">
                <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className={`w-full ${inputClass}`} />
                <textarea value={editBody} onChange={(e) => setEditBody(e.target.value)} rows={6} className={`w-full ${inputClass}`} />
                <div className="flex gap-2">
                  <button onClick={() => handleUpdate(d.id, { title: editTitle, draft_md: editBody })} className="px-3 py-1 rounded-lg bg-gradient-to-r from-pink-500 to-sky-500 text-white text-xs">
                    Save
                  </button>
                  <button onClick={() => setEditingId(null)} className="px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs">
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-semibold text-pink-500 dark:text-sky-400">
                    {d.title} <span className="text-xs text-slate-400">({d.status})</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <select
                      value={d.status}
                      onChange={(e) => handleUpdate(d.id, { status: e.target.value })}
                      className="text-[11px] px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#11131d]"
                    >
                      <option value="draft">draft</option>
                      <option value="reviewed">reviewed</option>
                      <option value="archived">archived</option>
                    </select>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(d.draft_md);
                        notify("ok", "Draft disalin ke clipboard!");
                      }}
                      className="text-xs px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-pink-400"
                    >
                      📋 Copy
                    </button>
                    <button
                      onClick={() => {
                        setEditingId(d.id);
                        setEditTitle(d.title);
                        setEditBody(d.draft_md);
                      }}
                      className="text-xs px-2 py-1 rounded-lg text-sky-600 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/40"
                    >
                      Edit
                    </button>
                    <button onClick={() => handleDelete(d.id)} className="text-xs px-2 py-1 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40">
                      Delete
                    </button>
                  </div>
                </div>
                <pre className="text-xs whitespace-pre-wrap text-slate-700 dark:text-slate-300">{d.draft_md}</pre>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
