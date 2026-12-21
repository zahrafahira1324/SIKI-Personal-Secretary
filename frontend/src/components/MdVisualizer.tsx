"use client";

import { useMemo, useRef, useState } from "react";
import MarkdownView from "@/components/MarkdownView";

type ProjectLite = { id: string; name: string };

export default function MdVisualizer({
  projects,
  onSaveToWorkspace,
}: {
  projects: ProjectLite[];
  onSaveToWorkspace: (projectId: string, title: string, contentMd: string) => Promise<void>;
}) {
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState("");
  const [content, setContent] = useState("");
  const [targetProjectId, setTargetProjectId] = useState(projects[0]?.id || "");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      setFileName(file.name.replace(/\.md$/i, ""));
      setContent(String(reader.result || ""));
    };
    reader.readAsText(file);
  };

  const stats = useMemo(() => {
    const lines = content.split("\n");
    const headings = lines
      .map((l) => l.trim())
      .filter((l) => /^#{1,2}\s+/.test(l))
      .map((l) => l.replace(/^#{1,2}\s+/, ""));
    const tables = lines.filter((l) => /^\|[\s:|-]+\|$/.test(l.trim())).length;
    const flows = lines.filter((l) => (l.includes(" → ") || l.includes(" -> ")) && !l.trim().startsWith("#")).length;
    const totalChecks = lines.filter((l) => /^[-*]\s+\[[ xX]\]\s+/.test(l.trim())).length;
    const doneChecks = lines.filter((l) => /^[-*]\s+\[[xX]\]\s+/.test(l.trim())).length;
    const pct = totalChecks > 0 ? Math.round((doneChecks / totalChecks) * 100) : 0;
    return { headings, tables, flows, totalChecks, doneChecks, pct };
  }, [content]);

  return (
    <div className="space-y-6">
      {/* Drop Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const f = e.dataTransfer.files?.[0];
          if (f) handleFile(f);
        }}
        onClick={() => fileInputRef.current?.click()}
        className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition ${
          dragging
            ? "border-pink-500 bg-pink-50/70 dark:bg-pink-950/30"
            : "border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-[#151722] hover:border-sky-400"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".md,.txt,.markdown"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
          }}
        />
        <p className="text-2xl mb-2">📄✨</p>
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          Drag & drop file <code>.md</code> di sini (atau klik untuk pilih file)
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Cocok untuk <code>README.md</code>, <code>PRD.md</code>, atau catatan teknis—otomatis diubah jadi flow map, tabel rapi, & checklist.
        </p>
      </div>

      {content && (
        <div className="space-y-5">
          {/* Summary Pills */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="px-3 py-1 rounded-full bg-white dark:bg-[#151722] border border-slate-200 dark:border-slate-800">
                📑 <strong>{stats.headings.length}</strong> Sections
              </span>
              <span className="px-3 py-1 rounded-full bg-white dark:bg-[#151722] border border-slate-200 dark:border-slate-800">
                📊 <strong>{stats.tables}</strong> Tables
              </span>
              <span className="px-3 py-1 rounded-full bg-white dark:bg-[#151722] border border-slate-200 dark:border-slate-800">
                🔀 <strong>{stats.flows}</strong> Flows
              </span>
              {stats.totalChecks > 0 && (
                <span className="px-3 py-1 rounded-full bg-white dark:bg-[#151722] border border-slate-200 dark:border-slate-800">
                  ✅ <strong>{stats.doneChecks}/{stats.totalChecks}</strong> ({stats.pct}%)
                </span>
              )}
            </div>

            {projects.length > 0 && (
              <div className="flex items-center gap-2">
                <select
                  value={targetProjectId || projects[0]?.id}
                  onChange={(e) => setTargetProjectId(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151722] text-xs"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => onSaveToWorkspace(targetProjectId || projects[0].id, fileName || "Visual Note", content)}
                  className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-pink-500 to-sky-500 text-white text-xs font-medium"
                >
                  Save to Workspace
                </button>
              </div>
            )}
          </div>

          {/* Checklist Progress Bar */}
          {stats.totalChecks > 0 && (
            <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-pink-500 to-sky-500 transition-all"
                style={{ width: `${stats.pct}%` }}
              />
            </div>
          )}

          {/* Auto Section Flow Map */}
          {stats.headings.length >= 2 && (
            <div className="p-4 rounded-2xl bg-white/80 dark:bg-[#151722] border border-slate-200/80 dark:border-slate-800 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Peta Alur Dokumen (Auto Flow Map)
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {stats.headings.slice(0, 12).map((h, idx) => (
                  <div key={idx} className="inline-flex items-center gap-2">
                    <span className="px-3 py-1.5 rounded-xl text-xs font-medium bg-gradient-to-r from-pink-50 to-sky-50 dark:from-pink-950/40 dark:to-sky-950/40 border border-pink-200/80 dark:border-sky-800/70">
                      {idx + 1}. {h}
                    </span>
                    {idx < Math.min(stats.headings.length, 12) - 1 && (
                      <span className="text-pink-400 dark:text-sky-400 font-bold text-xs">→</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Visual Markdown Content */}
          <div className="p-5 rounded-2xl bg-white/85 dark:bg-[#151722] border border-slate-200/80 dark:border-slate-800">
            <MarkdownView content={content} />
          </div>
        </div>
      )}
    </div>
  );
}
