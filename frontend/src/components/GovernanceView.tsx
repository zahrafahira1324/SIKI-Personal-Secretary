"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

type ProjectLite = { id: string; name: string };
type Decision = { id: string; project_name: string; decision_code: string; title: string; rationale: string; approval_status: string };
type AuditLog = { id: string; actor_type: string; action: string; target_table: string; created_at: string };
type IssueMeta = { id: string; project_name: string; severity: string; status: string; root_cause: string; resolution: string };

export default function GovernanceView({
  projects,
  notify,
}: {
  projects: ProjectLite[];
  notify: (type: "ok" | "err", text: string) => void;
}) {
  const [tab, setTab] = useState<"decisions" | "audit" | "issues">("decisions");
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [issues, setIssues] = useState<IssueMeta[]>([]);

  // Decision form
  const [projectId, setProjectId] = useState(projects[0]?.id || "");
  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [rationale, setRationale] = useState("");
  const [status, setStatus] = useState("approved");

  const loadAll = async () => {
    const [d, l, i] = await Promise.all([
      apiFetch("/api/v1/decisions").then((r) => (r.ok ? r.json() : { items: [] })),
      apiFetch("/api/v1/audit-logs").then((r) => (r.ok ? r.json() : { items: [] })),
      apiFetch("/api/v1/issues").then((r) => (r.ok ? r.json() : { items: [] })),
    ]);
    setDecisions(d.items || []);
    setLogs(l.items || []);
    setIssues(i.items || []);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleAddDecision = async (e: React.FormEvent) => {
    e.preventDefault();
    const pid = projectId || projects[0]?.id;
    if (!pid || !code.trim() || !title.trim()) return notify("err", "Lengkapi project, kode, dan judul keputusan");
    const res = await apiFetch("/api/v1/decisions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ project_id: pid, decision_code: code.trim(), title: title.trim(), rationale: rationale.trim(), approval_status: status }),
    });
    if (!res.ok) return notify("err", "Gagal menyimpan keputusan (pastikan kode unik)");
    setCode("");
    setTitle("");
    setRationale("");
    notify("ok", "Keputusan tersimpan!");
    loadAll();
  };

  const inputClass =
    "px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#11131d] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-400/60";

  return (
    <div className="space-y-5">
      <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-[#151722] p-0.5 text-xs">
        {[
          { id: "decisions", label: `⚖️ Decisions (${decisions.length})` },
          { id: "audit", label: `🕵️ Audit Logs (${logs.length})` },
          { id: "issues", label: `🐞 Issue Meta (${issues.length})` },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-3 py-1.5 rounded-lg font-medium ${tab === t.id ? "bg-gradient-to-r from-pink-500 to-sky-500 text-white" : "text-slate-500"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "decisions" && (
        <div className="space-y-4">
          <form onSubmit={handleAddDecision} className="p-4 rounded-2xl bg-white/85 dark:bg-[#151722] border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="grid gap-2 sm:grid-cols-3">
              <select value={projectId || projects[0]?.id || ""} onChange={(e) => setProjectId(e.target.value)} className={inputClass}>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
              <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="DEC-101" className={inputClass} />
              <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputClass}>
                {["approved", "pending", "revise", "blocked"].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Judul keputusan" className={`w-full ${inputClass}`} />
            <div className="flex gap-2">
              <input value={rationale} onChange={(e) => setRationale(e.target.value)} placeholder="Alasan / rationale" className={`flex-1 ${inputClass}`} />
              <button type="submit" className="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-sky-500 text-white text-xs font-medium">
                + Simpan
              </button>
            </div>
          </form>
          <div className="space-y-2">
            {decisions.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">Belum ada keputusan tercatat.</p>
            ) : (
              decisions.map((d) => (
                <div key={d.id} className="p-4 rounded-xl bg-white/80 dark:bg-[#151722] border border-slate-200 dark:border-slate-800 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-pink-600 dark:text-sky-400">{d.decision_code} — {d.title}</span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 uppercase">{d.approval_status}</span>
                  </div>
                  {d.rationale && <p className="text-xs text-slate-500 mt-1">{d.rationale}</p>}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === "audit" && (
        <div className="overflow-x-auto rounded-2xl bg-white/85 dark:bg-[#151722] border border-slate-200 dark:border-slate-800">
          <table className="w-full text-xs text-left">
            <thead className="bg-gradient-to-r from-pink-50 to-sky-50 dark:from-pink-950/30 dark:to-sky-950/30">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Actor</th>
                <th className="px-4 py-2.5 font-semibold">Action</th>
                <th className="px-4 py-2.5 font-semibold">Table</th>
                <th className="px-4 py-2.5 font-semibold">Waktu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {logs.map((l) => (
                <tr key={l.id}>
                  <td className="px-4 py-2">{l.actor_type === "trusted_agent" ? "🤖 MCP" : "👤 Owner"}</td>
                  <td className="px-4 py-2 font-mono">{l.action}</td>
                  <td className="px-4 py-2">{l.target_table}</td>
                  <td className="px-4 py-2 text-slate-400">{new Date(l.created_at).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "issues" && (
        <div className="space-y-2">
          {issues.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-6">Belum ada metadata issue terstruktur.</p>
          ) : (
            issues.map((it) => (
              <div key={it.id} className="p-4 rounded-xl bg-white/80 dark:bg-[#151722] border border-slate-200 dark:border-slate-800 text-sm">
                <div className="font-semibold">{it.project_name} • {it.severity} ({it.status})</div>
                {it.root_cause && <p className="text-xs text-slate-500 mt-1">Root cause: {it.root_cause}</p>}
                {it.resolution && <p className="text-xs text-emerald-600 mt-1">Resolution: {it.resolution}</p>}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
