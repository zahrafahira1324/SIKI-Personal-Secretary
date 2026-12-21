"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "../lib/api";

type InboxItem = {
  id: string;
  capture_type: string;
  raw_content: string;
  source_url?: string | null;
  suggested_category: string;
  status: string;
  created_at: string;
};

export default function InboxView({ onToast }: { onToast: (type: "ok" | "err", text: string) => void }) {
  const [items, setItems] = useState<InboxItem[]>([]);
  const [raw, setRaw] = useState("");
  const [url, setUrl] = useState("");

  const load = useCallback(async () => {
    const res = await apiFetch("/api/v1/inbox");
    if (res.ok) setItems((await res.json()).items || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const capture = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!raw.trim()) return;
    const res = await apiFetch("/api/v1/inbox", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ capture_type: url ? "link" : "text", raw_content: raw.trim(), source_url: url || null }),
    });
    if (res.ok) {
      const data = await res.json();
      setRaw("");
      setUrl("");
      onToast("ok", data.duplicate_detected ? "Tersimpan (peringatan: konten serupa sudah ada)" : "Tersimpan ke Universal Inbox");
      load();
    } else {
      onToast("err", "Gagal menyimpan ke Inbox");
    }
  };

  const promoteToTask = async (id: string) => {
    const res = await apiFetch(`/api/v1/inbox/${id}/promote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ target: "task" }),
    });
    if (res.ok) {
      onToast("ok", "Dipromosikan menjadi Task");
      load();
    }
  };

  const remove = async (id: string) => {
    const res = await apiFetch(`/api/v1/inbox/${id}`, { method: "DELETE" });
    if (res.ok) load();
  };

  return (
    <div className="rounded-2xl border border-pink-100 dark:border-slate-800 bg-white/85 dark:bg-slate-900/80 p-5 space-y-4">
      <div>
        <h2 className="font-semibold text-slate-800 dark:text-slate-100">Universal Inbox (Quick Capture)</h2>
        <p className="text-xs text-slate-500">Tangkap ide, catatan, atau link dengan cepat lalu promosikan menjadi Task saat siap.</p>
      </div>

      <form onSubmit={capture} className="space-y-2">
        <textarea
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          rows={2}
          placeholder="Tulis ide, catatan cepat, atau ringkasan..."
          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
        />
        <div className="flex flex-wrap gap-2">
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="URL sumber (opsional)"
            className="flex-1 min-w-[200px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <button type="submit" className="rounded-xl bg-gradient-to-r from-pink-500 to-sky-500 px-4 py-2 text-sm font-medium text-white">
            + Capture
          </button>
        </div>
      </form>

      <div className="space-y-2">
        {items.length === 0 ? (
          <p className="text-sm text-slate-400">Inbox kosong.</p>
        ) : (
          items.map((it) => (
            <div key={it.id} className="rounded-xl border border-slate-100 dark:border-slate-800 p-3 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1 flex-1 min-w-[220px]">
                <div className="text-sm text-slate-800 dark:text-slate-100">{it.raw_content}</div>
                <div className="text-xs text-slate-400">
                  {it.capture_type} · {it.status}
                  {it.source_url ? ` · ${it.source_url}` : ""}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {it.status === "pending" && (
                  <button onClick={() => promoteToTask(it.id)} className="rounded-lg bg-sky-500 hover:bg-sky-600 px-3 py-1.5 text-xs font-medium text-white">
                    Promote → Task
                  </button>
                )}
                <button onClick={() => remove(it.id)} className="text-xs text-rose-500 hover:underline">
                  Hapus
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
