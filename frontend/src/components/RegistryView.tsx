"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

type ProjectLite = { id: string; name: string };
type Automation = {
  id: string;
  project_name?: string;
  name: string;
  platform: string;
  workflow_id: string;
  trigger_type: string;
  status: string;
  url: string;
  notes: string;
};
type Integration = {
  id: string;
  project_name?: string;
  service_name: string;
  base_url: string;
  env_var_names: string;
  status: string;
  notes: string;
};

export default function RegistryView({
  projects,
  notify,
}: {
  projects: ProjectLite[];
  notify: (type: "ok" | "err", text: string) => void;
}) {
  const [tab, setTab] = useState<"automations" | "integrations">("automations");
  const [automations, setAutomations] = useState<Automation[]>([]);
  const [integrations, setIntegrations] = useState<Integration[]>([]);

  // Automation form
  const [autoName, setAutoName] = useState("");
  const [autoPlatform, setAutoPlatform] = useState("n8n");
  const [autoWorkflowId, setAutoWorkflowId] = useState("");
  const [autoTrigger, setAutoTrigger] = useState("");
  const [autoUrl, setAutoUrl] = useState("");

  // Integration form
  const [intName, setIntName] = useState("");
  const [intUrl, setIntUrl] = useState("");
  const [intEnvVars, setIntEnvVars] = useState("");
  const [intNotes, setIntNotes] = useState("");

  const loadAll = async () => {
    const [a, i] = await Promise.all([
      apiFetch("/api/v1/automations").then((r) => (r.ok ? r.json() : { items: [] })),
      apiFetch("/api/v1/integrations").then((r) => (r.ok ? r.json() : { items: [] })),
    ]);
    setAutomations(a.items || []);
    setIntegrations(i.items || []);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const addAutomation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!autoName.trim()) return notify("err", "Nama automation wajib diisi");
    const res = await apiFetch("/api/v1/automations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        project_id: projects[0]?.id || null,
        name: autoName.trim(),
        platform: autoPlatform,
        workflow_id: autoWorkflowId.trim(),
        trigger_type: autoTrigger.trim(),
        url: autoUrl.trim(),
      }),
    });
    if (!res.ok) return notify("err", "Gagal menambah automation");
    setAutoName("");
    setAutoWorkflowId("");
    setAutoTrigger("");
    setAutoUrl("");
    notify("ok", "Automation tersimpan!");
    loadAll();
  };

  const addIntegration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!intName.trim()) return notify("err", "Nama service wajib diisi");
    const res = await apiFetch("/api/v1/integrations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        project_id: projects[0]?.id || null,
        service_name: intName.trim(),
        base_url: intUrl.trim(),
        env_var_names: intEnvVars.trim(),
        notes: intNotes.trim(),
      }),
    });
    if (!res.ok) return notify("err", "Gagal menambah integration");
    setIntName("");
    setIntUrl("");
    setIntEnvVars("");
    setIntNotes("");
    notify("ok", "Integration tersimpan!");
    loadAll();
  };

  const inputClass =
    "px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#11131d] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-400/60";

  return (
    <div className="space-y-5">
      <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-[#151722] p-0.5 text-xs">
        <button
          onClick={() => setTab("automations")}
          className={`px-3 py-1.5 rounded-lg font-medium ${tab === "automations" ? "bg-gradient-to-r from-pink-500 to-sky-500 text-white" : "text-slate-500"}`}
        >
          ⚙️ Automations ({automations.length})
        </button>
        <button
          onClick={() => setTab("integrations")}
          className={`px-3 py-1.5 rounded-lg font-medium ${tab === "integrations" ? "bg-gradient-to-r from-pink-500 to-sky-500 text-white" : "text-slate-500"}`}
        >
          🔌 Integrations ({integrations.length})
        </button>
      </div>

      {tab === "automations" ? (
        <div className="space-y-4">
          <form onSubmit={addAutomation} className="p-4 rounded-2xl bg-white/85 dark:bg-[#151722] border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="grid gap-2 sm:grid-cols-3">
              <input value={autoName} onChange={(e) => setAutoName(e.target.value)} placeholder="Nama Workflow (mis. Distributor SO)" className={inputClass} />
              <select value={autoPlatform} onChange={(e) => setAutoPlatform(e.target.value)} className={inputClass}>
                <option value="n8n">n8n</option>
                <option value="cron">Cron / Scheduler</option>
                <option value="github_actions">GitHub Actions</option>
                <option value="other">Other</option>
              </select>
              <input value={autoWorkflowId} onChange={(e) => setAutoWorkflowId(e.target.value)} placeholder="Workflow ID (mis. xX6YUI9nqt4UexRJ)" className={inputClass} />
            </div>
            <div className="flex flex-wrap gap-2">
              <input value={autoTrigger} onChange={(e) => setAutoTrigger(e.target.value)} placeholder="Trigger (Webhook / Schedule)" className={inputClass} />
              <input value={autoUrl} onChange={(e) => setAutoUrl(e.target.value)} placeholder="https://n8n..." className={`flex-1 ${inputClass}`} />
              <button type="submit" className="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-sky-500 text-white text-xs font-medium">
                + Simpan
              </button>
            </div>
          </form>

          <div className="overflow-x-auto rounded-2xl bg-white/85 dark:bg-[#151722] border border-slate-200 dark:border-slate-800">
            <table className="w-full text-xs text-left">
              <thead className="bg-gradient-to-r from-pink-50 to-sky-50 dark:from-pink-950/30 dark:to-sky-950/30">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Nama</th>
                  <th className="px-4 py-2.5 font-semibold">Platform</th>
                  <th className="px-4 py-2.5 font-semibold">Workflow ID</th>
                  <th className="px-4 py-2.5 font-semibold">Trigger</th>
                  <th className="px-4 py-2.5 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {automations.map((a) => (
                  <tr key={a.id}>
                    <td className="px-4 py-2.5 font-medium">
                      {a.url ? <a href={a.url} target="_blank" rel="noreferrer" className="text-sky-600 dark:text-sky-400 hover:underline">{a.name}</a> : a.name}
                    </td>
                    <td className="px-4 py-2.5">{a.platform}</td>
                    <td className="px-4 py-2.5 font-mono">{a.workflow_id || "-"}</td>
                    <td className="px-4 py-2.5">{a.trigger_type || "-"}</td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        onClick={async () => {
                          await apiFetch(`/api/v1/automations/${a.id}`, { method: "DELETE" });
                          notify("ok", "Automation dihapus");
                          loadAll();
                        }}
                        className="text-red-500 hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <form onSubmit={addIntegration} className="p-4 rounded-2xl bg-white/85 dark:bg-[#151722] border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="grid gap-2 sm:grid-cols-2">
              <input value={intName} onChange={(e) => setIntName(e.target.value)} placeholder="Service Name (mis. Business Central)" className={inputClass} />
              <input value={intUrl} onChange={(e) => setIntUrl(e.target.value)} placeholder="Base URL" className={inputClass} />
            </div>
            <div className="flex flex-wrap gap-2">
              <input value={intEnvVars} onChange={(e) => setIntEnvVars(e.target.value)} placeholder="Env Var Names ONLY (jangan isi secret!)" className={`flex-1 ${inputClass}`} />
              <input value={intNotes} onChange={(e) => setIntNotes(e.target.value)} placeholder="Catatan" className={`flex-1 ${inputClass}`} />
              <button type="submit" className="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-sky-500 text-white text-xs font-medium">
                + Simpan
              </button>
            </div>
          </form>

          <div className="space-y-2">
            {integrations.map((i) => (
              <div key={i.id} className="p-4 rounded-xl bg-white/80 dark:bg-[#151722] border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-sm">
                <div>
                  <div className="font-semibold text-pink-600 dark:text-sky-400">{i.service_name}</div>
                  {i.base_url && <div className="text-xs text-slate-500">{i.base_url}</div>}
                  {i.env_var_names && <div className="text-[11px] font-mono text-slate-400 mt-0.5">Env keys: {i.env_var_names}</div>}
                </div>
                <button
                  onClick={async () => {
                    await apiFetch(`/api/v1/integrations/${i.id}`, { method: "DELETE" });
                    notify("ok", "Integration dihapus");
                    loadAll();
                  }}
                  className="text-xs text-red-500 hover:underline"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
