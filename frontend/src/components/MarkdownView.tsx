"use client";

import React from "react";

function renderInline(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-slate-900 dark:text-slate-100">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 rounded bg-pink-50 dark:bg-sky-950/60 text-pink-600 dark:text-sky-300 text-[12px] font-mono"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

function FlowChartStrip({ steps }: { steps: string[] }) {
  return (
    <div className="flex flex-wrap items-center gap-2 py-2">
      {steps.map((step, idx) => (
        <React.Fragment key={idx}>
          <div className="px-3 py-1.5 rounded-xl text-xs font-medium bg-gradient-to-r from-pink-50 to-sky-50 dark:from-pink-950/40 dark:to-sky-950/40 border border-pink-200/80 dark:border-sky-800/70 text-slate-800 dark:text-slate-100 shadow-sm">
            {renderInline(step.trim())}
          </div>
          {idx < steps.length - 1 && (
            <span className="text-pink-500 dark:text-sky-400 font-bold text-sm">→</span>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

export default function MarkdownView({ content }: { content: string }) {
  const lines = (content || "").split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const raw = lines[i];
    const line = raw.trimEnd();
    const trimmed = line.trim();

    if (!trimmed) {
      blocks.push(<div key={`sp-${i}`} className="h-1" />);
      i++;
      continue;
    }

    // Fenced code block (``` ... ```)
    if (trimmed.startsWith("```")) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      blocks.push(
        <div key={`code-${i}`} className="rounded-xl bg-slate-900 dark:bg-[#0b0d14] text-slate-100 p-3 text-xs font-mono overflow-x-auto border border-slate-800">
          {lang && <div className="text-[10px] uppercase tracking-wider text-sky-400 mb-1.5">{lang}</div>}
          <pre className="whitespace-pre">{codeLines.join("\n")}</pre>
        </div>
      );
      continue;
    }

    // Markdown table (| a | b |)
    if (trimmed.startsWith("|") && trimmed.endsWith("|")) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        tableLines.push(lines[i].trim());
        i++;
      }
      const parseRow = (row: string) =>
        row
          .slice(1, -1)
          .split("|")
          .map((c) => c.trim());
      const rows = tableLines
        .filter((r) => !/^\|[\s:|-]+\|$/.test(r))
        .map(parseRow);
      if (rows.length > 0) {
        const [head, ...body] = rows;
        blocks.push(
          <div key={`tbl-${i}`} className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 my-2">
            <table className="w-full text-xs text-left">
              <thead className="bg-gradient-to-r from-pink-50 to-sky-50 dark:from-pink-950/30 dark:to-sky-950/30 text-slate-700 dark:text-slate-200">
                <tr>
                  {head.map((cell, ci) => (
                    <th key={ci} className="px-3 py-2 font-semibold border-b border-slate-200 dark:border-slate-800">
                      {renderInline(cell)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {body.map((r, ri) => (
                  <tr key={ri} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    {r.map((cell, ci) => (
                      <td key={ci} className="px-3 py-2 text-slate-700 dark:text-slate-300">
                        {renderInline(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }
      continue;
    }

    // Auto Flowchart for arrow chains (A -> B -> C or A → B → C)
    if ((trimmed.includes(" → ") || trimmed.includes(" -> ")) && !trimmed.startsWith("#")) {
      const cleanLine = trimmed.replace(/^[-*]\s+/, "");
      const sep = cleanLine.includes(" → ") ? " → " : " -> ";
      const parts = cleanLine.split(sep).filter(Boolean);
      if (parts.length >= 2) {
        blocks.push(<FlowChartStrip key={`flow-${i}`} steps={parts} />);
        i++;
        continue;
      }
    }

    // Headings
    if (trimmed.startsWith("### ")) {
      blocks.push(
        <h4 key={`h4-${i}`} className="font-semibold text-sm text-pink-600 dark:text-sky-400 pt-1">
          {renderInline(trimmed.slice(4))}
        </h4>
      );
      i++;
      continue;
    }
    if (trimmed.startsWith("## ")) {
      blocks.push(
        <h3 key={`h3-${i}`} className="font-semibold text-base text-pink-600 dark:text-sky-400 pt-2">
          {renderInline(trimmed.slice(3))}
        </h3>
      );
      i++;
      continue;
    }
    if (trimmed.startsWith("# ")) {
      blocks.push(
        <h2 key={`h2-${i}`} className="font-bold text-lg text-slate-900 dark:text-slate-100 pt-2">
          {renderInline(trimmed.slice(2))}
        </h2>
      );
      i++;
      continue;
    }

    // Checklist (- [ ] or - [x])
    const chk = trimmed.match(/^[-*]\s+\[([ xX])\]\s+(.*)$/);
    if (chk) {
      const done = chk[1].toLowerCase() === "x";
      blocks.push(
        <div key={`chk-${i}`} className="flex items-start gap-2 pl-2">
          <span
            className={`mt-0.5 inline-flex items-center justify-center w-4 h-4 rounded border text-[10px] shrink-0 ${
              done
                ? "bg-gradient-to-r from-pink-500 to-sky-500 border-transparent text-white"
                : "border-slate-300 dark:border-slate-600"
            }`}
          >
            {done ? "✓" : ""}
          </span>
          <span className={done ? "line-through text-slate-400" : ""}>{renderInline(chk[2])}</span>
        </div>
      );
      i++;
      continue;
    }

    // Bullet list
    if (/^[-*]\s+/.test(trimmed)) {
      blocks.push(
        <div key={`ul-${i}`} className="flex gap-2 pl-2">
          <span className="text-pink-400 dark:text-sky-400">•</span>
          <span>{renderInline(trimmed.replace(/^[-*]\s+/, ""))}</span>
        </div>
      );
      i++;
      continue;
    }

    // Numbered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const num = trimmed.match(/^(\d+\.)\s+/)?.[1] || "•";
      blocks.push(
        <div key={`ol-${i}`} className="flex gap-2 pl-2">
          <span className="font-medium text-pink-500 dark:text-sky-400">{num}</span>
          <span>{renderInline(trimmed.replace(/^\d+\.\s+/, ""))}</span>
        </div>
      );
      i++;
      continue;
    }

    blocks.push(<p key={`p-${i}`}>{renderInline(trimmed)}</p>);
    i++;
  }

  return <div className="space-y-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">{blocks}</div>;
}
