"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "../lib/api";

type TaskItem = {
  id: string;
  title: string;
  notes?: string | null;
  status: string;
  priority: string;
  due_at?: string | null;
  recurrence_rule?: string | null;
};

type CalendarEvent = {
  id: string;
  title: string;
  start_at: string;
  all_day: boolean;
};

export default function TasksView({ onToast }: { onToast: (type: "ok" | "err", text: string) => void }) {
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [weekly, setWeekly] = useState<{ completed_tasks_7d: number; records_7d: number }>({
    completed_tasks_7d: 0,
    records_7d: 0,
  });
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("medium");
  const [dueAt, setDueAt] = useState("");
  const [evTitle, setEvTitle] = useState("");
  const [evStart, setEvStart] = useState("");

  const loadAll = useCallback(async () => {
    try {
      const [tRes, cRes, wRes] = await Promise.all([
        apiFetch("/api/v1/tasks"),
        apiFetch("/api/v1/calendar"),
        apiFetch("/api/v1/daily/weekly-review"),
      ]);
      if (tRes.ok) setTasks((await tRes.json()).items || []);
      if (cRes.ok) setEvents((await cRes.json()).items || []);
      if (wRes.ok) setWeekly(await wRes.json());
    } catch {
      onToast("err", "Gagal memuat data Daily Secretary");
    }
  }, [onToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const addTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const res = await apiFetch("/api/v1/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim(),
        priority,
        due_at: dueAt ? new Date(dueAt).toISOString() : null,
      }),
    });
    if (res.ok) {
      setTitle("");
      setDueAt("");
      onToast("ok", "Task ditambahkan");
      loadAll();
    } else {
      onToast("err", "Gagal menambah task");
    }
  };

  const toggleTask = async (t: TaskItem) => {
    const next = t.status === "done" ? "todo" : "done";
    const res = await apiFetch(`/api/v1/tasks/${t.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    if (res.ok) loadAll();
  };

  const deleteTask = async (id: string) => {
    const res = await apiFetch(`/api/v1/tasks/${id}`, { method: "DELETE" });
    if (res.ok) {
      onToast("ok", "Task dihapus");
      loadAll();
    }
  };

  const addEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim() || !evStart) return;
    const res = await apiFetch("/api/v1/calendar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: evTitle.trim(), start_at: new Date(evStart).toISOString() }),
    });
    if (res.ok) {
      setEvTitle("");
      setEvStart("");
      onToast("ok", "Agenda ditambahkan");
      loadAll();
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-pink-100 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 p-4">
          <div className="text-xs text-slate-500">Open Tasks</div>
          <div className="text-2xl font-bold text-pink-600">{tasks.filter((t) => t.status !== "done").length}</div>
        </div>
        <div className="rounded-2xl border border-sky-100 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 p-4">
          <div className="text-xs text-slate-500">Done (7d)</div>
          <div className="text-2xl font-bold text-sky-600">{weekly.completed_tasks_7d}</div>
        </div>
        <div className="rounded-2xl border border-pink-100 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 p-4">
          <div className="text-xs text-slate-500">Records (7d)</div>
          <div className="text-2xl font-bold text-purple-600">{weekly.records_7d}</div>
        </div>
        <div className="rounded-2xl border border-sky-100 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 p-4">
          <div className="text-xs text-slate-500">Calendar Events</div>
          <div className="text-2xl font-bold text-slate-700 dark:text-slate-200">{events.length}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl border border-pink-100 dark:border-slate-800 bg-white/85 dark:bg-slate-900/80 p-5 space-y-4">
          <h2 className="font-semibold text-slate-800 dark:text-slate-100">Daily Tasks</h2>
          <form onSubmit={addTask} className="flex flex-wrap gap-2">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Tambah task baru..."
              className="flex-1 min-w-[180px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-sm"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
            <input
              type="datetime-local"
              value={dueAt}
              onChange={(e) => setDueAt(e.target.value)}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-sm"
            />
            <button type="submit" className="rounded-xl bg-gradient-to-r from-pink-500 to-sky-500 px-4 py-2 text-sm font-medium text-white">
              + Task
            </button>
          </form>

          <div className="space-y-2">
            {tasks.length === 0 ? (
              <p className="text-sm text-slate-400">Belum ada task. Tambahkan task pertamamu!</p>
            ) : (
              tasks.map((t) => (
                <div key={t.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 dark:border-slate-800 px-3 py-2.5">
                  <label className="flex items-center gap-3 cursor-pointer flex-1">
                    <input type="checkbox" checked={t.status === "done"} onChange={() => toggleTask(t)} className="h-4 w-4 accent-pink-500" />
                    <span className={`text-sm ${t.status === "done" ? "line-through text-slate-400" : "text-slate-800 dark:text-slate-100"}`}>
                      {t.title}
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-pink-50 dark:bg-slate-800 text-pink-600 dark:text-pink-300">
                      {t.priority}
                    </span>
                  </label>
                  <button onClick={() => deleteTask(t.id)} className="text-xs text-rose-500 hover:underline">
                    Hapus
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-sky-100 dark:border-slate-800 bg-white/85 dark:bg-slate-900/80 p-5 space-y-4">
          <h2 className="font-semibold text-slate-800 dark:text-slate-100">Agenda & Calendar</h2>
          <form onSubmit={addEvent} className="space-y-2">
            <input
              value={evTitle}
              onChange={(e) => setEvTitle(e.target.value)}
              placeholder="Nama agenda..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <input
              type="datetime-local"
              value={evStart}
              onChange={(e) => setEvStart(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <button type="submit" className="w-full rounded-xl bg-sky-500 hover:bg-sky-600 px-3 py-2 text-sm font-medium text-white">
              + Tambah Agenda
            </button>
          </form>
          <div className="space-y-2">
            {events.length === 0 ? (
              <p className="text-sm text-slate-400">Belum ada agenda.</p>
            ) : (
              events.map((ev) => (
                <div key={ev.id} className="rounded-xl border border-slate-100 dark:border-slate-800 px-3 py-2 text-sm">
                  <div className="font-medium text-slate-800 dark:text-slate-100">{ev.title}</div>
                  <div className="text-xs text-slate-500">{new Date(ev.start_at).toLocaleString("id-ID")}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
