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

export default function MarkdownView({ content }: { content: string }) {
  const lines = (content || "").split("\n");
  return (
    <div className="space-y-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
      {lines.map((raw, idx) => {
        const line = raw.trimEnd();
        if (!line.trim()) return <div key={idx} className="h-1" />;
        if (line.startsWith("### ")) {
          return (
            <h4 key={idx} className="font-semibold text-sm text-pink-600 dark:text-sky-400 pt-1">
              {renderInline(line.slice(4))}
            </h4>
          );
        }
        if (line.startsWith("## ")) {
          return (
            <h3 key={idx} className="font-semibold text-base text-pink-600 dark:text-sky-400 pt-2">
              {renderInline(line.slice(3))}
            </h3>
          );
        }
        if (line.startsWith("# ")) {
          return (
            <h2 key={idx} className="font-bold text-lg text-slate-900 dark:text-slate-100 pt-2">
              {renderInline(line.slice(2))}
            </h2>
          );
        }
        if (/^[-*]\s+/.test(line)) {
          return (
            <div key={idx} className="flex gap-2 pl-2">
              <span className="text-pink-400 dark:text-sky-400">•</span>
              <span>{renderInline(line.replace(/^[-*]\s+/, ""))}</span>
            </div>
          );
        }
        if (/^\d+\.\s+/.test(line)) {
          const num = line.match(/^(\d+\.)\s+/)?.[1] || "•";
          return (
            <div key={idx} className="flex gap-2 pl-2">
              <span className="font-medium text-pink-500 dark:text-sky-400">{num}</span>
              <span>{renderInline(line.replace(/^\d+\.\s+/, ""))}</span>
            </div>
          );
        }
        return <p key={idx}>{renderInline(line)}</p>;
      })}
    </div>
  );
}
