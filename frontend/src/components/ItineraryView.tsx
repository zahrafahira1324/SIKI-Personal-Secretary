"use client";

import React, { useEffect, useMemo, useState } from "react";

type ItineraryItem = {
  id: string;
  trip_name: string;
  day_number: number;
  time_slot: string;
  activity: string;
  location: string;
  notes: string;
  budget: number;
  status: "planned" | "done";
};

function formatRupiah(n: number): string {
  return "Rp " + (n || 0).toLocaleString("id-ID");
}

export default function ItineraryView({
  notify,
}: {
  notify: (type: "ok" | "err", text: string) => void;
}) {
  const [items, setItems] = useState<ItineraryItem[]>([]);
  const [viewMode, setViewMode] = useState<"flow" | "table">("flow");
  const [selectedTrip, setSelectedTrip] = useState("");

  // Form states
  const [tripName, setTripName] = useState("");
  const [dayNumber, setDayNumber] = useState("1");
  const [timeSlot, setTimeSlot] = useState("09:00");
  const [activity, setActivity] = useState("");
  const [location, setLocation] = useState("");
  const [budget, setBudget] = useState("");
  const [notes, setNotes] = useState("");

  const loadItems = async () => {
    try {
      const res = await fetch("/api/v1/itinerary").then((r) => r.json());
      setItems(res.items || []);
    } catch {
      notify("err", "Gagal memuat itinerary");
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const tripNames = useMemo(
    () => Array.from(new Set(items.map((i) => i.trip_name))),
    [items]
  );

  const visibleItems = useMemo(
    () => (selectedTrip ? items.filter((i) => i.trip_name === selectedTrip) : items),
    [items, selectedTrip]
  );

  const totalBudget = useMemo(
    () => visibleItems.reduce((sum, i) => sum + (i.budget || 0), 0),
    [visibleItems]
  );

  const groupedByDay = useMemo(() => {
    const map = new Map<string, ItineraryItem[]>();
    for (const item of visibleItems) {
      const key = `${item.trip_name}__${item.day_number}`;
      const list = map.get(key) || [];
      list.push(item);
      map.set(key, list);
    }
    return Array.from(map.entries());
  }, [visibleItems]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalTrip = tripName.trim() || selectedTrip || "Liburan";
    if (!activity.trim()) return notify("err", "Isi aktivitasnya dulu ya!");
    const res = await fetch("/api/v1/itinerary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        trip_name: finalTrip,
        day_number: Math.max(1, Number(dayNumber) || 1),
        time_slot: timeSlot.trim(),
        activity: activity.trim(),
        location: location.trim(),
        budget: Number(budget) || 0,
        notes: notes.trim(),
      }),
    });
    if (!res.ok) return notify("err", "Gagal menyimpan jadwal");
    setTripName(finalTrip);
    setActivity("");
    setLocation("");
    setBudget("");
    setNotes("");
    notify("ok", "Jadwal ditambahkan!");
    loadItems();
  };

  const toggleDone = async (item: ItineraryItem) => {
    const next = item.status === "done" ? "planned" : "done";
    await fetch(`/api/v1/itinerary/${item.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    loadItems();
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/v1/itinerary/${id}`, { method: "DELETE" });
    notify("ok", "Jadwal dihapus");
    loadItems();
  };

  const inputClass =
    "px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#11131d] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-pink-400/60";

  return (
    <div className="space-y-6">
      {/* Add Form */}
      <form
        onSubmit={handleAdd}
        className="p-5 rounded-2xl bg-white/85 dark:bg-[#151722] border border-slate-200/80 dark:border-slate-800 space-y-3"
      >
        <div className="grid gap-2 sm:grid-cols-4">
          <input
            value={tripName}
            onChange={(e) => setTripName(e.target.value)}
            placeholder="Nama Trip (mis. Bali 2026)"
            className={`sm:col-span-2 ${inputClass}`}
          />
          <input
            type="number"
            min={1}
            value={dayNumber}
            onChange={(e) => setDayNumber(e.target.value)}
            placeholder="Hari ke-"
            className={inputClass}
          />
          <input
            value={timeSlot}
            onChange={(e) => setTimeSlot(e.target.value)}
            placeholder="Jam (09:00)"
            className={inputClass}
          />
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          <input
            value={activity}
            onChange={(e) => setActivity(e.target.value)}
            placeholder="Aktivitas (mis. Pantai Kuta)"
            className={`sm:col-span-1 ${inputClass}`}
          />
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Lokasi"
            className={inputClass}
          />
          <input
            type="number"
            min={0}
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            placeholder="Budget (Rp)"
            className={inputClass}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Catatan (opsional, mis. bawa kamera)"
            className={`flex-1 ${inputClass}`}
          />
          <button
            type="submit"
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-sky-500 text-white text-sm font-medium"
          >
            + Tambah Jadwal
          </button>
        </div>
      </form>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedTrip}
            onChange={(e) => setSelectedTrip(e.target.value)}
            className={`text-xs ${inputClass}`}
          >
            <option value="">Semua Trip</option>
            {tripNames.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <span className="text-xs px-3 py-1.5 rounded-full bg-white/80 dark:bg-[#151722] border border-slate-200 dark:border-slate-800">
            💰 Total Estimasi: <strong className="text-pink-600 dark:text-sky-400">{formatRupiah(totalBudget)}</strong>
          </span>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-[#151722] p-0.5 text-xs">
          <button
            onClick={() => setViewMode("flow")}
            className={`px-3 py-1 rounded-lg font-medium ${
              viewMode === "flow" ? "bg-gradient-to-r from-pink-500 to-sky-500 text-white" : "text-slate-500"
            }`}
          >
            🔀 Flowchart
          </button>
          <button
            onClick={() => setViewMode("table")}
            className={`px-3 py-1 rounded-lg font-medium ${
              viewMode === "table" ? "bg-gradient-to-r from-pink-500 to-sky-500 text-white" : "text-slate-500"
            }`}
          >
            📊 Table
          </button>
        </div>
      </div>

      {/* Empty State */}
      {visibleItems.length === 0 ? (
        <div className="p-10 text-center rounded-2xl bg-white/60 dark:bg-[#151722] border border-dashed border-slate-300 dark:border-slate-700 text-sm text-slate-400">
          ✈️ Belum ada jadwal liburan. Tambahkan aktivitas pertamamu di atas!
        </div>
      ) : viewMode === "flow" ? (
        <div className="space-y-4">
          {groupedByDay.map(([key, dayItems]) => {
            const [tName, dNum] = key.split("__");
            return (
              <div
                key={key}
                className="p-4 rounded-2xl bg-white/80 dark:bg-[#151722] border border-slate-200/80 dark:border-slate-800 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider bg-gradient-to-r from-pink-500 to-sky-500 bg-clip-text text-transparent">
                    ✈️ {tName} — Hari {dNum}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {formatRupiah(dayItems.reduce((s, x) => s + (x.budget || 0), 0))}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {dayItems.map((item, idx) => (
                    <React.Fragment key={item.id}>
                      <div
                        className={`p-3 rounded-xl border text-xs min-w-[160px] space-y-1 transition ${
                          item.status === "done"
                            ? "bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 opacity-75"
                            : "bg-gradient-to-r from-pink-50/80 to-sky-50/80 dark:from-pink-950/30 dark:to-sky-950/30 border-pink-200/70 dark:border-sky-800/70"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-pink-600 dark:text-sky-400">{item.time_slot || "--:--"}</span>
                          <div className="flex items-center gap-1">
                            <button onClick={() => toggleDone(item)} title="Tandai selesai" className="hover:scale-110">
                              {item.status === "done" ? "✅" : "⬜"}
                            </button>
                            <button onClick={() => handleDelete(item.id)} title="Hapus" className="text-slate-400 hover:text-red-500">
                              ×
                            </button>
                          </div>
                        </div>
                        <p className={`font-medium text-slate-800 dark:text-slate-100 ${item.status === "done" ? "line-through" : ""}`}>
                          {item.activity}
                        </p>
                        {item.location && <p className="text-[11px] text-slate-500">📍 {item.location}</p>}
                        {item.budget > 0 && <p className="text-[11px] text-slate-500">{formatRupiah(item.budget)}</p>}
                      </div>
                      {idx < dayItems.length - 1 && (
                        <span className="text-pink-400 dark:text-sky-400 font-bold text-sm">→</span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-white/85 dark:bg-[#151722] border border-slate-200/80 dark:border-slate-800">
          <table className="w-full text-sm text-left">
            <thead className="bg-gradient-to-r from-pink-50 to-sky-50 dark:from-pink-950/30 dark:to-sky-950/30 text-xs text-slate-600 dark:text-slate-300">
              <tr>
                <th className="px-4 py-3 font-semibold">Trip</th>
                <th className="px-4 py-3 font-semibold">Hari</th>
                <th className="px-4 py-3 font-semibold">Jam</th>
                <th className="px-4 py-3 font-semibold">Aktivitas</th>
                <th className="px-4 py-3 font-semibold">Lokasi</th>
                <th className="px-4 py-3 font-semibold text-right">Budget</th>
                <th className="px-4 py-3 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {visibleItems.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                  <td className="px-4 py-3 text-xs font-medium">{item.trip_name}</td>
                  <td className="px-4 py-3 text-xs">Hari {item.day_number}</td>
                  <td className="px-4 py-3 text-xs text-pink-600 dark:text-sky-400 font-medium">{item.time_slot || "-"}</td>
                  <td className={`px-4 py-3 font-medium ${item.status === "done" ? "line-through text-slate-400" : ""}`}>
                    {item.activity}
                    {item.notes && <div className="text-[11px] font-normal text-slate-400">{item.notes}</div>}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">{item.location || "-"}</td>
                  <td className="px-4 py-3 text-xs text-right whitespace-nowrap">{formatRupiah(item.budget)}</td>
                  <td className="px-4 py-3 text-right whitespace-nowrap space-x-1">
                    <button onClick={() => toggleDone(item)} className="text-xs px-2 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                      {item.status === "done" ? "✅" : "⬜"}
                    </button>
                    <button onClick={() => handleDelete(item.id)} className="text-xs px-2 py-1 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
