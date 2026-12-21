"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import SikiMascot, { MascotPrefs } from "@/components/SikiMascot";

type PetStats = {
  hunger: number;
  happiness: number;
  energy: number;
  xp: number;
  level: number;
  lastUpdated: number;
};

type ReminderItem = {
  id: string;
  text: string;
  time: string;
  done: boolean;
};

const DEFAULT_STATS: PetStats = {
  hunger: 80,
  happiness: 85,
  energy: 90,
  xp: 0,
  level: 1,
  lastUpdated: Date.now(),
};

const FOODS = [
  { label: "🍓 Stroberi", hunger: 18, happiness: 6, xp: 8 },
  { label: "🧋 Boba Pink", hunger: 12, happiness: 14, xp: 10 },
  { label: "🍜 Ramen", hunger: 30, happiness: 8, xp: 12 },
  { label: "🍪 Cookie", hunger: 14, happiness: 10, xp: 8 },
];

const QUICK_REMINDERS = [
  { text: "Minum air putih 💧", time: "10:00" },
  { text: "Istirahat mata 5 menit 👀", time: "14:00" },
  { text: "Cek email & task Strata 📬", time: "16:00" },
  { text: "Bikin Standup Report 📋", time: "17:00" },
];

function clamp(v: number): number {
  return Math.max(0, Math.min(100, Math.round(v)));
}

export default function PetGameView({
  prefs,
  onUpdatePrefs,
  pendingIssuesCount,
  notify,
}: {
  prefs: MascotPrefs;
  onUpdatePrefs: (patch: Partial<MascotPrefs>) => void;
  pendingIssuesCount: number;
  notify: (type: "ok" | "err", text: string) => void;
}) {
  const [stats, setStats] = useState<PetStats>(DEFAULT_STATS);
  const [moodText, setMoodText] = useState(`Hai! Aku ${prefs.name}, siap nemenin kamu hari ini! ✨`);
  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [remText, setRemText] = useState("");
  const [remTime, setRemTime] = useState("10:00");
  const [showWardrobe, setShowWardrobe] = useState(false);
  const petWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedStats = localStorage.getItem("siki_pet_stats");
    if (savedStats) {
      try {
        const parsed: PetStats = JSON.parse(savedStats);
        // Gentle decay based on hours elapsed
        const hours = Math.min(24, (Date.now() - (parsed.lastUpdated || Date.now())) / 3_600_000);
        setStats({
          ...parsed,
          hunger: clamp(parsed.hunger - hours * 3),
          happiness: clamp(parsed.happiness - hours * 2),
          energy: clamp(parsed.energy - hours * 1.5),
          lastUpdated: Date.now(),
        });
      } catch {
        // ignore
      }
    }
    const savedRem = localStorage.getItem("siki_pet_reminders");
    if (savedRem) {
      try {
        setReminders(JSON.parse(savedRem));
      } catch {
        // ignore
      }
    }
  }, []);

  const persistStats = (next: PetStats) => {
    const withTs = { ...next, lastUpdated: Date.now() };
    setStats(withTs);
    localStorage.setItem("siki_pet_stats", JSON.stringify(withTs));
  };

  const persistReminders = (next: ReminderItem[]) => {
    setReminders(next);
    localStorage.setItem("siki_pet_reminders", JSON.stringify(next));
  };

  const gainXp = (base: PetStats, addXp: number): PetStats => {
    let xp = base.xp + addXp;
    let level = base.level;
    while (xp >= 100) {
      xp -= 100;
      level += 1;
      notify("ok", `🎉 Yeay! ${prefs.name} naik ke Level ${level}!`);
    }
    return { ...base, xp, level };
  };

  const bounce = (mode: "happy" | "eat" | "sleep") => {
    if (!petWrapRef.current) return;
    if (mode === "happy") {
      gsap.fromTo(
        petWrapRef.current,
        { y: 0, rotation: 0 },
        { y: -18, rotation: 6, duration: 0.22, yoyo: true, repeat: 3, ease: "power2.out" }
      );
    } else if (mode === "eat") {
      gsap.fromTo(
        petWrapRef.current,
        { scale: 1 },
        { scale: 1.14, duration: 0.16, yoyo: true, repeat: 3, ease: "back.out(2)" }
      );
    } else {
      gsap.fromTo(
        petWrapRef.current,
        { y: 0, scaleY: 1 },
        { y: 8, scaleY: 0.92, duration: 0.4, yoyo: true, repeat: 1, ease: "sine.inOut" }
      );
    }
  };

  const feed = (food: (typeof FOODS)[number]) => {
    const next = gainXp(
      {
        ...stats,
        hunger: clamp(stats.hunger + food.hunger),
        happiness: clamp(stats.happiness + food.happiness),
      },
      food.xp
    );
    persistStats(next);
    bounce("eat");
    setMoodText(`Nom nom! ${food.label.slice(2).trim()} enak banget~ makasih! (+${food.xp} XP)`);
  };

  const play = (action: "pet" | "ball" | "dance") => {
    if (stats.energy < 10) {
      setMoodText(`${prefs.name} ngantuk nih… tidur sebentar dulu yuk 😴`);
      return;
    }
    const next = gainXp(
      {
        ...stats,
        happiness: clamp(stats.happiness + (action === "pet" ? 12 : 18)),
        energy: clamp(stats.energy - (action === "pet" ? 4 : 10)),
        hunger: clamp(stats.hunger - (action === "pet" ? 2 : 5)),
      },
      action === "pet" ? 8 : 14
    );
    persistStats(next);
    bounce("happy");
    const lines = {
      pet: `Hehe geli~ makasih udah elus ${prefs.name}! 💕`,
      ball: `Yeay main tangkap bola! Seru banget! 🎾`,
      dance: `♪ Joget dulu biar nggak stres kerja! ♪ 💃`,
    };
    setMoodText(lines[action]);
  };

  const nap = () => {
    const next = gainXp(
      {
        ...stats,
        energy: clamp(stats.energy + 35),
        happiness: clamp(stats.happiness + 5),
      },
      5
    );
    persistStats(next);
    bounce("sleep");
    setMoodText(`Zzz… tidur sebentar bikin ${prefs.name} seger lagi! 🌙`);
  };

  const addReminder = (text: string, time: string) => {
    const clean = text.trim();
    if (!clean) return notify("err", "Tulis dulu isi reminder-nya ya!");
    persistReminders([...reminders, { id: String(Date.now() + Math.random()), text: clean, time, done: false }]);
    setRemText("");
    notify("ok", `${prefs.name} akan ingetin kamu jam ${time}!`);
    setMoodText(`Siap! Nanti ${prefs.name} ingetin "${clean}" jam ${time} yaa 🔔`);
  };

  const toggleReminder = (id: string) => {
    const target = reminders.find((r) => r.id === id);
    const next = reminders.map((r) => (r.id === id ? { ...r, done: !r.done } : r));
    persistReminders(next);
    if (target && !target.done) {
      const upgraded = gainXp(
        {
          ...stats,
          happiness: clamp(stats.happiness + 15),
        },
        20
      );
      persistStats(upgraded);
      bounce("happy");
      setMoodText(`Keren banget! "${target.text}" udah selesai! (+20 XP) 🎉`);
    }
  };

  const deleteReminder = (id: string) => {
    persistReminders(reminders.filter((r) => r.id !== id));
  };

  const pendingRemCount = reminders.filter((r) => !r.done).length;
  const inputClass =
    "px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#11131d] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-pink-400/60";

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      {/* Left: Pou-style Pet Arena */}
      <div className="lg:col-span-3 p-6 rounded-3xl bg-gradient-to-br from-pink-50/90 via-white to-sky-50/90 dark:from-[#1b1220] dark:via-[#151722] dark:to-[#101c28] border border-pink-200/70 dark:border-sky-900/60 space-y-5 text-center shadow-sm">
        <div className="flex items-center justify-between">
          <div className="text-left">
            <h2 className="text-lg font-bold bg-gradient-to-r from-pink-600 to-sky-600 bg-clip-text text-transparent">
              {prefs.name} <span className="text-xs font-medium text-slate-400">({prefs.personality})</span>
            </h2>
            <p className="text-[11px] text-slate-500">Level {stats.level} • {stats.xp}/100 XP</p>
          </div>
          <button
            onClick={() => setShowWardrobe(!showWardrobe)}
            className="text-xs px-3 py-1.5 rounded-full bg-white/80 dark:bg-[#11131d] border border-slate-200 dark:border-slate-700 hover:border-pink-400"
          >
            🎀 Lemari Baju
          </button>
        </div>

        {/* Speech Bubble */}
        <div className="inline-block max-w-md px-4 py-2 rounded-2xl bg-white/90 dark:bg-[#11131d] border border-pink-200/70 dark:border-sky-800/70 text-xs sm:text-sm text-slate-700 dark:text-slate-200 shadow-sm">
          {moodText}
        </div>

        {/* Mascot */}
        <div ref={petWrapRef} className="py-2 flex justify-center">
          <SikiMascot size={175} prefs={prefs} onClick={() => play("pet")} />
        </div>

        {/* Wardrobe Drawer */}
        {showWardrobe && (
          <div className="p-3 rounded-2xl bg-white/85 dark:bg-[#11131d] border border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-2 text-left">
            <div>
              <label className="text-[10px] text-slate-400">Hiasan Kepala</label>
              <select
                value={prefs.headwear}
                onChange={(e) => onUpdatePrefs({ headwear: e.target.value as MascotPrefs["headwear"] })}
                className={`w-full mt-1 text-xs ${inputClass}`}
              >
                <option value="none">Polos</option>
                <option value="ribbon">Pink Ribbon</option>
                <option value="crown">Gold Crown</option>
                <option value="cat_ears">Cat Ears</option>
                <option value="beret">Sky Beret</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] text-slate-400">Baju / Aksesoris</label>
              <select
                value={prefs.outfit}
                onChange={(e) => onUpdatePrefs({ outfit: e.target.value as MascotPrefs["outfit"] })}
                className={`w-full mt-1 text-xs ${inputClass}`}
              >
                <option value="none">Polos</option>
                <option value="bowtie">Bowtie</option>
                <option value="scarf">Cozy Scarf</option>
                <option value="hoodie">Sky Hoodie</option>
              </select>
            </div>
          </div>
        )}

        {/* Stats Bars */}
        <div className="grid grid-cols-3 gap-3 text-left">
          {[
            { label: "🍓 Kenyang", value: stats.hunger, color: "from-pink-400 to-rose-400" },
            { label: "💖 Senang", value: stats.happiness, color: "from-fuchsia-400 to-pink-500" },
            { label: "⚡ Energi", value: stats.energy, color: "from-sky-400 to-cyan-400" },
          ].map((b) => (
            <div key={b.label} className="space-y-1">
              <div className="flex justify-between text-[11px] text-slate-600 dark:text-slate-300">
                <span>{b.label}</span>
                <span className="font-semibold">{b.value}%</span>
              </div>
              <div className="h-2 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                <div className={`h-full bg-gradient-to-r ${b.color} transition-all duration-300`} style={{ width: `${b.value}%` }} />
              </div>
            </div>
          ))}
        </div>

        {/* Feed Buttons */}
        <div className="space-y-2">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Kasih Makan</p>
          <div className="flex flex-wrap justify-center gap-2">
            {FOODS.map((f) => (
              <button
                key={f.label}
                onClick={() => feed(f)}
                className="px-3 py-1.5 rounded-full text-xs font-medium bg-white dark:bg-[#11131d] border border-pink-200 dark:border-pink-900/60 hover:bg-pink-50 dark:hover:bg-pink-950/40 transition"
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Play / Care Buttons */}
        <div className="flex flex-wrap justify-center gap-2 pt-1">
          <button onClick={() => play("pet")} className="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-sky-500 text-white text-xs font-medium">
            🤗 Elus
          </button>
          <button onClick={() => play("ball")} className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#11131d] text-xs font-medium hover:border-sky-400">
            🎾 Main Bola
          </button>
          <button onClick={() => play("dance")} className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#11131d] text-xs font-medium hover:border-pink-400">
            💃 Joget
          </button>
          <button onClick={nap} className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#11131d] text-xs font-medium hover:border-sky-400">
            😴 Tidur
          </button>
        </div>
      </div>

      {/* Right: Cute Reminder Buddy */}
      <div className="lg:col-span-2 p-5 rounded-3xl bg-white/85 dark:bg-[#151722] border border-slate-200/80 dark:border-slate-800 space-y-4">
        <div>
          <h3 className="text-sm font-bold text-pink-600 dark:text-sky-400">🔔 Reminder Lucu dari {prefs.name}</h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Selesaikan reminder buat kasih {prefs.name} <strong>+20 XP & +15% Senang</strong>!
          </p>
        </div>

        {/* Smart SIKI Alert */}
        {pendingIssuesCount > 0 && (
          <div className="p-3 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 text-xs text-amber-800 dark:text-amber-200">
            Psst! Ada <strong>{pendingIssuesCount}</strong> catatan <code>issue</code> di SIKI yang belum beres~ jangan lupa dicek ya!
          </div>
        )}

        {/* Add Reminder Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addReminder(remText, remTime);
          }}
          className="space-y-2"
        >
          <input value={remText} onChange={(e) => setRemText(e.target.value)} placeholder="Ingatkan aku untuk..." className={`w-full ${inputClass}`} />
          <div className="flex gap-2">
            <input type="time" value={remTime} onChange={(e) => setRemTime(e.target.value)} className={inputClass} />
            <button type="submit" className="flex-1 px-4 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-sky-500 text-white text-xs font-medium">
              + Pasang Reminder
            </button>
          </div>
        </form>

        {/* Quick Reminder Chips */}
        <div className="flex flex-wrap gap-1.5">
          {QUICK_REMINDERS.map((qr) => (
            <button
              key={qr.text}
              onClick={() => addReminder(qr.text, qr.time)}
              className="text-[11px] px-2.5 py-1 rounded-full border border-dashed border-slate-300 dark:border-slate-700 hover:border-pink-400"
            >
              + {qr.text}
            </button>
          ))}
        </div>

        {/* List */}
        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
          {reminders.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-6">
              Belum ada reminder. Pasang satu biar {prefs.name} bisa nemenin kamu!
            </p>
          ) : (
            reminders.map((r) => (
              <div
                key={r.id}
                className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-xs ${
                  r.done
                    ? "bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/60 opacity-70"
                    : "bg-slate-50/80 dark:bg-[#11131d] border-slate-200/70 dark:border-slate-800"
                }`}
              >
                <button onClick={() => toggleReminder(r.id)} className="flex items-center gap-2 text-left flex-1 min-w-0">
                  <span>{r.done ? "✅" : "⬜"}</span>
                  <div className="min-w-0">
                    <p className={`font-medium truncate ${r.done ? "line-through text-slate-400" : ""}`}>{r.text}</p>
                    <p className="text-[10px] text-pink-500 dark:text-sky-400">⏰ {r.time} WIB</p>
                  </div>
                </button>
                <button onClick={() => deleteReminder(r.id)} className="text-slate-400 hover:text-red-500 px-1">
                  ×
                </button>
              </div>
            ))
          )}
        </div>

        {pendingRemCount > 0 && (
          <p className="text-[11px] text-center text-slate-400">
            {pendingRemCount} reminder aktif menunggumu!
          </p>
        )}
      </div>
    </div>
  );
}
