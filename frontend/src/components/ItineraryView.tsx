"use client";

import React, { useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/lib/api";

type ItineraryCategory = "transport" | "hotel" | "food" | "wisata" | "shopping" | "other";

type ItineraryItem = {
  id: string;
  trip_name: string;
  day_number: number;
  time_slot: string;
  activity: string;
  location: string;
  category: ItineraryCategory;
  notes: string;
  budget: number;
  status: "planned" | "done";
};

type PackingItem = { id: string; text: string; checked: boolean };

const CAT_META: Record<ItineraryCategory, { label: string; icon: string }> = {
  transport: { label: "Transport", icon: "🚗" },
  hotel: { label: "Hotel", icon: "🏨" },
  food: { label: "Kuliner", icon: "🍜" },
  wisata: { label: "Wisata", icon: "🏝️" },
  shopping: { label: "Belanja", icon: "🛍️" },
  other: { label: "Lainnya", icon: "📌" },
};

const QUICK_PACKING = ["KTP / Paspor", "Charger & Powerbank", "Obat Pribadi", "Skincare", "Baju Ganti"];

function formatRupiah(n: number): string {
  return "Rp " + (n || 0).toLocaleString("id-ID");
}

function mapsUrl(location: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`;
}

export default function ItineraryView({
  notify,
}: {
  notify: (type: "ok" | "err", text: string) => void;
}) {
  const [items, setItems] = useState<ItineraryItem[]>([]);
  const [viewMode, setViewMode] = useState<"flow" | "table" | "packing">("flow");
  const [selectedTrip, setSelectedTrip] = useState("");

  // Form states
  const [tripName, setTripName] = useState("");
  const [dayNumber, setDayNumber] = useState("1");
  const [timeSlot, setTimeSlot] = useState("09:00");
  const [category, setCategory] = useState<ItineraryCategory>("wisata");
  const [activity, setActivity] = useState("");
  const [location, setLocation] = useState("");
  const [budget, setBudget] = useState("");
  const [notes, setNotes] = useState("");

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<ItineraryItem>>({});

  // Packing list state (persisted in localStorage per trip)
  const [packingMap, setPackingMap] = useState<Record<string, PackingItem[]>>({});
  const [newPackText, setNewPackText] = useState("");

  const loadItems = async () => {
    try {
      const r = await apiFetch("/api/v1/itinerary");
      if (!r.ok) return notify("err", "Sesi habis atau gagal memuat itinerary");
      const res = await r.json();
      setItems(res.items || []);
    } catch {
      notify("err", "Gagal memuat itinerary");
    }
  };

  useEffect(() => {
    loadItems();
    const saved = localStorage.getItem("siki_packing_list");
    if (saved) {
      try {
        setPackingMap(JSON.parse(saved));
      } catch {
        // ignore
      }
    }
  }, []);

  const savePacking = (next: Record<string, PackingItem[]>) => {
    setPackingMap(next);
    localStorage.setItem("siki_packing_list", JSON.stringify(next));
  };

  const tripNames = useMemo(() => Array.from(new Set(items.map((i) => i.trip_name))), [items]);
  const activePackKey = selectedTrip || tripNames[0] || "Umum";
  const activePackItems = packingMap[activePackKey] || [];

  const visibleItems = useMemo(
    () => (selectedTrip ? items.filter((i) => i.trip_name === selectedTrip) : items),
    [items, selectedTrip]
  );

  const totalBudget = useMemo(() => visibleItems.reduce((sum, i) => sum + (i.budget || 0), 0), [visibleItems]);
  const doneCount = useMemo(() => visibleItems.filter((i) => i.status === "done").length, [visibleItems]);
  const progressPct = visibleItems.length > 0 ? Math.round((doneCount / visibleItems.length) * 100) : 0;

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
    const res = await apiFetch("/api/v1/itinerary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        trip_name: finalTrip,
        day_number: Math.max(1, Number(dayNumber) || 1),
        time_slot: timeSlot.trim(),
        category,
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
    await apiFetch(`/api/v1/itinerary/${item.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    loadItems();
  };

  const startEdit = (item: ItineraryItem) => {
    setEditingId(item.id);
    setEditForm({
      day_number: item.day_number,
      time_slot: item.time_slot,
      category: item.category || "wisata",
      activity: item.activity,
      location: item.location,
      budget: item.budget,
      notes: item.notes,
    });
  };

  const handleSaveEdit = async (id: string) => {
    const res = await apiFetch(`/api/v1/itinerary/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...editForm,
        day_number: Number(editForm.day_number) || 1,
        budget: Number(editForm.budget) || 0,
      }),
    });
    if (!res.ok) return notify("err", "Gagal memperbarui jadwal");
    setEditingId(null);
    notify("ok", "Jadwal diperbarui!");
    loadItems();
  };

  const handleDelete = async (id: string) => {
    await apiFetch(`/api/v1/itinerary/${id}`, { method: "DELETE" });
    notify("ok", "Jadwal dihapus");
    loadItems();
  };

  const handleCopyItinerary = () => {
    if (!visibleItems.length) return notify("err", "Belum ada jadwal untuk disalin");
    const lines: string[] = [
      `✈️ *Itinerary ${selectedTrip || "Liburan"}*`,
      `💰 Total Estimasi: ${formatRupiah(totalBudget)}`,
      "",
    ];
    for (const [key, dayItems] of groupedByDay) {
      const [tName, dNum] = key.split("__");
      const dayBudget = dayItems.reduce((s, x) => s + (x.budget || 0), 0);
      lines.push(`*${tName} — Hari ${dNum}* (${formatRupiah(dayBudget)})`);
      for (const it of dayItems) {
        const meta = CAT_META[it.category || "wisata"] || CAT_META.other;
        const loc = it.location ? ` @ ${it.location}` : "";
        const bud = it.budget > 0 ? ` — ${formatRupiah(it.budget)}` : "";
        lines.push(`${it.status === "done" ? "✅" : "•"} ${it.time_slot || "--:--"} ${meta.icon} ${it.activity}${loc}${bud}`);
        if (it.notes) lines.push(`   _${it.notes}_`);
      }
      lines.push("");
    }
    navigator.clipboard.writeText(lines.join("\n"));
    notify("ok", "Itinerary disalin! Siap paste ke WA / Notes.");
  };

  const addPackItem = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const nextList = [...activePackItems, { id: String(Date.now() + Math.random()), text: clean, checked: false }];
    savePacking({ ...packingMap, [activePackKey]: nextList });
    setNewPackText("");
  };

  const togglePackItem = (id: string) => {
    const nextList = activePackItems.map((p) => (p.id === id ? { ...p, checked: !p.checked } : p));
    savePacking({ ...packingMap, [activePackKey]: nextList });
  };

  const removePackItem = (id: string) => {
    const nextList = activePackItems.filter((p) => p.id !== id);
    savePacking({ ...packingMap, [activePackKey]: nextList });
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
        <div className="grid gap-2 sm:grid-cols-5">
          <input
            value={tripName}
            onChange={(e) => setTripName(e.target.value)}
            placeholder="Nama Trip (mis. Bali 2026)"
            className={`sm:col-span-2 ${inputClass}`}
          />
          <input type="number" min={1} value={dayNumber} onChange={(e) => setDayNumber(e.target.value)} placeholder="Hari ke-" className={inputClass} />
          <input value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)} placeholder="Jam (09:00)" className={inputClass} />
          <select value={category} onChange={(e) => setCategory(e.target.value as ItineraryCategory)} className={inputClass}>
            {Object.entries(CAT_META).map(([k, v]) => (
              <option key={k} value={k}>
                {v.icon} {v.label}
              </option>
            ))}
          </select>
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          <input value={activity} onChange={(e) => setActivity(e.target.value)} placeholder="Aktivitas (mis. Pantai Kuta)" className={inputClass} />
          <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Lokasi (link Google Maps otomatis)" className={inputClass} />
          <input type="number" min={0} value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="Budget (Rp)" className={inputClass} />
        </div>
        <div className="flex flex-wrap gap-2">
          <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Catatan (mis. bawa kamera, tiket QR)" className={`flex-1 ${inputClass}`} />
          <button type="submit" className="px-5 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-sky-500 text-white text-sm font-medium">
            + Tambah Jadwal
          </button>
        </div>
      </form>

      {/* Summary & Toolbar */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <select value={selectedTrip} onChange={(e) => setSelectedTrip(e.target.value)} className={`text-xs ${inputClass}`}>
              <option value="">Semua Trip</option>
              {tripNames.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <span className="text-xs px-3 py-1.5 rounded-full bg-white/80 dark:bg-[#151722] border border-slate-200 dark:border-slate-800">
              💰 <strong className="text-pink-600 dark:text-sky-400">{formatRupiah(totalBudget)}</strong>
            </span>
            <span className="text-xs px-3 py-1.5 rounded-full bg-white/80 dark:bg-[#151722] border border-slate-200 dark:border-slate-800">
              ✅ <strong>{doneCount}/{visibleItems.length}</strong> ({progressPct}%)
            </span>
            <button
              onClick={handleCopyItinerary}
              className="text-xs px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-[#151722] hover:border-pink-400"
            >
              📋 Copy (WA)
            </button>
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-[#151722] p-0.5 text-xs">
            <button
              onClick={() => setViewMode("flow")}
              className={`px-3 py-1 rounded-lg font-medium ${viewMode === "flow" ? "bg-gradient-to-r from-pink-500 to-sky-500 text-white" : "text-slate-500"}`}
            >
              🔀 Flowchart
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={`px-3 py-1 rounded-lg font-medium ${viewMode === "table" ? "bg-gradient-to-r from-pink-500 to-sky-500 text-white" : "text-slate-500"}`}
            >
              📊 Table
            </button>
            <button
              onClick={() => setViewMode("packing")}
              className={`px-3 py-1 rounded-lg font-medium ${viewMode === "packing" ? "bg-gradient-to-r from-pink-500 to-sky-500 text-white" : "text-slate-500"}`}
            >
              🧳 Packing
            </button>
          </div>
        </div>

        {visibleItems.length > 0 && viewMode !== "packing" && (
          <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-pink-500 to-sky-500 transition-all" style={{ width: `${progressPct}%` }} />
          </div>
        )}
      </div>

      {/* Inline Edit Modal */}
      {editingId && (
        <div className="p-4 rounded-2xl bg-white dark:bg-[#151722] border border-pink-300 dark:border-sky-800 shadow-lg space-y-2">
          <p className="text-xs font-semibold text-pink-600 dark:text-sky-400">Edit Jadwal</p>
          <div className="grid gap-2 sm:grid-cols-4">
            <input type="number" min={1} value={editForm.day_number ?? 1} onChange={(e) => setEditForm({ ...editForm, day_number: Number(e.target.value) })} className={inputClass} />
            <input value={editForm.time_slot ?? ""} onChange={(e) => setEditForm({ ...editForm, time_slot: e.target.value })} placeholder="Jam" className={inputClass} />
            <select value={editForm.category || "wisata"} onChange={(e) => setEditForm({ ...editForm, category: e.target.value as ItineraryCategory })} className={inputClass}>
              {Object.entries(CAT_META).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.icon} {v.label}
                </option>
              ))}
            </select>
            <input type="number" min={0} value={editForm.budget ?? 0} onChange={(e) => setEditForm({ ...editForm, budget: Number(e.target.value) })} placeholder="Budget" className={inputClass} />
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <input value={editForm.activity ?? ""} onChange={(e) => setEditForm({ ...editForm, activity: e.target.value })} placeholder="Aktivitas" className={inputClass} />
            <input value={editForm.location ?? ""} onChange={(e) => setEditForm({ ...editForm, location: e.target.value })} placeholder="Lokasi" className={inputClass} />
          </div>
          <input value={editForm.notes ?? ""} onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })} placeholder="Catatan" className={`w-full ${inputClass}`} />
          <div className="flex gap-2">
            <button onClick={() => handleSaveEdit(editingId)} className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-pink-500 to-sky-500 text-white text-xs font-medium">
              Simpan Perubahan
            </button>
            <button onClick={() => setEditingId(null)} className="px-4 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
              Batal
            </button>
          </div>
        </div>
      )}

      {/* Packing List View */}
      {viewMode === "packing" ? (
        <div className="p-5 rounded-2xl bg-white/85 dark:bg-[#151722] border border-slate-200/80 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-pink-600 dark:text-sky-400">
              🧳 Packing List — {activePackKey}
            </h3>
            <span className="text-xs text-slate-400">
              {activePackItems.filter((p) => p.checked).length}/{activePackItems.length} siap
            </span>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addPackItem(newPackText);
            }}
            className="flex gap-2"
          >
            <input value={newPackText} onChange={(e) => setNewPackText(e.target.value)} placeholder="Tambah barang bawaan..." className={`flex-1 ${inputClass}`} />
            <button type="submit" className="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-sky-500 text-white text-xs font-medium">
              + Tambah
            </button>
          </form>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_PACKING.map((qp) => (
              <button key={qp} onClick={() => addPackItem(qp)} className="text-[11px] px-2.5 py-1 rounded-full border border-dashed border-slate-300 dark:border-slate-700 hover:border-pink-400">
                + {qp}
              </button>
            ))}
          </div>
          <div className="space-y-1.5">
            {activePackItems.length === 0 ? (
              <p className="text-xs text-slate-400 py-3 text-center">Belum ada barang di packing list.</p>
            ) : (
              activePackItems.map((p) => (
                <div key={p.id} className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50/70 dark:bg-[#11131d] text-sm">
                  <button onClick={() => togglePackItem(p.id)} className="flex items-center gap-2 text-left">
                    <span>{p.checked ? "✅" : "⬜"}</span>
                    <span className={p.checked ? "line-through text-slate-400" : ""}>{p.text}</span>
                  </button>
                  <button onClick={() => removePackItem(p.id)} className="text-xs text-slate-400 hover:text-red-500">
                    ×
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      ) : visibleItems.length === 0 ? (
        <div className="p-10 text-center rounded-2xl bg-white/60 dark:bg-[#151722] border border-dashed border-slate-300 dark:border-slate-700 text-sm text-slate-400">
          ✈️ Belum ada jadwal liburan. Tambahkan aktivitas pertamamu di atas!
        </div>
      ) : viewMode === "flow" ? (
        <div className="space-y-4">
          {groupedByDay.map(([key, dayItems]) => {
            const [tName, dNum] = key.split("__");
            return (
              <div key={key} className="p-4 rounded-2xl bg-white/80 dark:bg-[#151722] border border-slate-200/80 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider bg-gradient-to-r from-pink-500 to-sky-500 bg-clip-text text-transparent">
                    ✈️ {tName} — Hari {dNum}
                  </span>
                  <span className="text-[11px] text-slate-400">{formatRupiah(dayItems.reduce((s, x) => s + (x.budget || 0), 0))}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {dayItems.map((item, idx) => {
                    const meta = CAT_META[item.category || "wisata"] || CAT_META.other;
                    return (
                      <React.Fragment key={item.id}>
                        <div
                          className={`p-3 rounded-xl border text-xs min-w-[180px] space-y-1 transition ${
                            item.status === "done"
                              ? "bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 opacity-75"
                              : "bg-gradient-to-r from-pink-50/80 to-sky-50/80 dark:from-pink-950/30 dark:to-sky-950/30 border-pink-200/70 dark:border-sky-800/70"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-pink-600 dark:text-sky-400">
                              {meta.icon} {item.time_slot || "--:--"}
                            </span>
                            <div className="flex items-center gap-1">
                              <button onClick={() => toggleDone(item)} title="Selesai">
                                {item.status === "done" ? "✅" : "⬜"}
                              </button>
                              <button onClick={() => startEdit(item)} title="Edit" className="text-sky-500 hover:opacity-80">
                                ✎
                              </button>
                              <button onClick={() => handleDelete(item.id)} title="Hapus" className="text-slate-400 hover:text-red-500">
                                ×
                              </button>
                            </div>
                          </div>
                          <p className={`font-medium text-slate-800 dark:text-slate-100 ${item.status === "done" ? "line-through" : ""}`}>{item.activity}</p>
                          {item.location && (
                            <a href={mapsUrl(item.location)} target="_blank" rel="noreferrer" className="inline-block text-[11px] text-sky-600 dark:text-sky-400 hover:underline">
                              📍 {item.location}
                            </a>
                          )}
                          {item.budget > 0 && <p className="text-[11px] text-slate-500">{formatRupiah(item.budget)}</p>}
                          {item.notes && <p className="text-[10px] text-slate-400 italic">{item.notes}</p>}
                        </div>
                        {idx < dayItems.length - 1 && <span className="text-pink-400 dark:text-sky-400 font-bold text-sm">→</span>}
                      </React.Fragment>
                    );
                  })}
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
                <th className="px-4 py-3 font-semibold">Kategori</th>
                <th className="px-4 py-3 font-semibold">Aktivitas</th>
                <th className="px-4 py-3 font-semibold">Lokasi</th>
                <th className="px-4 py-3 font-semibold text-right">Budget</th>
                <th className="px-4 py-3 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {visibleItems.map((item) => {
                const meta = CAT_META[item.category || "wisata"] || CAT_META.other;
                return (
                  <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="px-4 py-3 text-xs font-medium">{item.trip_name}</td>
                    <td className="px-4 py-3 text-xs whitespace-nowrap">Hari {item.day_number}</td>
                    <td className="px-4 py-3 text-xs text-pink-600 dark:text-sky-400 font-medium">{item.time_slot || "-"}</td>
                    <td className="px-4 py-3 text-xs whitespace-nowrap">
                      {meta.icon} {meta.label}
                    </td>
                    <td className={`px-4 py-3 font-medium ${item.status === "done" ? "line-through text-slate-400" : ""}`}>
                      {item.activity}
                      {item.notes && <div className="text-[11px] font-normal text-slate-400">{item.notes}</div>}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {item.location ? (
                        <a href={mapsUrl(item.location)} target="_blank" rel="noreferrer" className="text-sky-600 dark:text-sky-400 hover:underline">
                          📍 {item.location}
                        </a>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-right whitespace-nowrap">{formatRupiah(item.budget)}</td>
                    <td className="px-4 py-3 text-right whitespace-nowrap space-x-1">
                      <button onClick={() => toggleDone(item)} className="text-xs px-1.5 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                        {item.status === "done" ? "✅" : "⬜"}
                      </button>
                      <button onClick={() => startEdit(item)} className="text-xs px-1.5 py-1 rounded-lg text-sky-600 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/40">
                        Edit
                      </button>
                      <button onClick={() => handleDelete(item.id)} className="text-xs px-1.5 py-1 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40">
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
