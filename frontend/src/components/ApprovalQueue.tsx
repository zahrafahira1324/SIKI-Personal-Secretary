"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "../lib/api";

type ProposalItem = {
  id: string;
  agent_name: string;
  action_type: string;
  title: string;
  payload_json: Record<string, unknown>;
  status: string;
  reason?: string | null;
  created_at: string;
};

export default function ApprovalQueue({ onToast }: { onToast: (type: "ok" | "err", text: string) => void }) {
  const [items, setItems] = useState<ProposalItem[]>([]);

  const load = useCallback(async () => {
    const res = await apiFetch("/api/v1/proposals");
    if (res.ok) setItems((await res.json()).items || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const decide = async (id: string, action: "approve" | "reject") => {
    const res = await apiFetch(`/api/v1/proposals/${id}/${action}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    if (res.ok) {
      onToast("ok", action === "approve" ? "Proposal disetujui" : "Proposal ditolak");
      load();
    } else {
      onToast("err", "Gagal memproses proposal");
    }
  };

  return (
    <div className="rounded-2xl border border-pink-100 dark:border-slate-800 bg-white/85 dark:bg-slate-900/80 p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-slate-800 dark:text-slate-100">Approval Queue (Human-in-the-Loop)</h2>
          <p className="text-xs text-slate-500">AI & MCP agent proposals require explicit owner approval before execution.</p>
        </div>
        <button onClick={load} className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700">
          Refresh
        </button>
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-slate-400">Belum ada proposal tindakan yang menunggu persetujuan.</p>
      ) : (
        <div className="space-y-2.5">
          {items.map((p) => (
            <div key={p.id} className="rounded-xl border border-slate-100 dark:border-slate-800 p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-purple-50 dark:bg-slate-800 text-purple-600 dark:text-purple-300">
                    {p.agent_name}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-sky-50 dark:bg-slate-800 text-sky-600 dark:text-sky-300">
                    {p.action_type}
                  </span>
                  <span className="text-xs font-medium uppercase text-slate-500">{p.status}</span>
                </div>
                <div className="text-sm font-medium text-slate-800 dark:text-slate-100">{p.title}</div>
              </div>
              {p.status === "pending" && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => decide(p.id, "approve")}
                    className="rounded-lg bg-emerald-500 hover:bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => decide(p.id, "reject")}
                    className="rounded-lg bg-rose-500 hover:bg-rose-600 px-3 py-1.5 text-xs font-medium text-white"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
