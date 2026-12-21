"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import SikiMascot, { MascotPrefs } from "@/components/SikiMascot";
import { playPetSound } from "@/lib/petSounds";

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

type FxParticle = {
  id: number;
  emoji: string;
  x: number;
  y: number;
  scale?: number;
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
  { emoji: "🍓", label: "🍓 Stroberi", hunger: 18, happiness: 6, xp: 8 },
  { emoji: "🧋", label: "🧋 Boba Pink", hunger: 12, happiness: 14, xp: 10 },
  { emoji: "🍜", label: "🍜 Ramen", hunger: 30, happiness: 8, xp: 12 },
  { emoji: "🍪", label: "🍪 Cookie", hunger: 14, happiness: 10, xp: 8 },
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
  const [sleeping, setSleeping] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [particles, setParticles] = useState<FxParticle[]>([]);

  const petWrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const flyingPropRef = useRef<HTMLDivElement>(null);
  const nextParticleId = useRef(1);

  useEffect(() => {
    const savedStats = localStorage.getItem("siki_pet_stats");
    if (savedStats) {
      try {
        const parsed: PetStats = JSON.parse(savedStats);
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

  const spawnBurst = (emojis: string[]) => {
    const created: FxParticle[] = emojis.map((emoji, i) => ({
      id: nextParticleId.current++,
      emoji,
      x: (i - (emojis.length - 1) / 2) * 34 + (Math.random() * 14 - 7),
      y: Math.random() * 10 - 5,
      scale: 0.9 + Math.random() * 0.4,
    }));
    setParticles((prev) => [...prev, ...created]);
    setTimeout(() => {
      const ids = new Set(created.map((c) => c.id));
      setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
    }, 1250);
  };

  // Animate newly added particles with GSAP
  useEffect(() => {
    if (!stageRef.current || particles.length === 0) return;
    const nodes = stageRef.current.querySelectorAll(".siki-fx-particle:not([data-animated='1'])");
    nodes.forEach((node) => {
      node.setAttribute("data-animated", "1");
      gsap.fromTo(
        node,
        { y: 0, opacity: 1, scale: 0.5 },
        {
          y: -95 - Math.random() * 35,
          x: (Math.random() - 0.5) * 45,
          opacity: 0,
          scale: 1.35,
          duration: 1.15,
          ease: "power2.out",
        }
      );
    });
  }, [particles]);

  const gainXp = (base: PetStats, addXp: number): PetStats => {
    let xp = base.xp + addXp;
    let level = base.level;
    while (xp >= 100) {
      xp -= 100;
      level += 1;
      spawnBurst(["🎉", "✨", "⭐", "💖", "🎊"]);
      playPetSound("levelup", soundOn);
      notify("ok", `🎉 Yeay! ${prefs.name} naik ke Level ${level}!`);
    }
    return { ...base, xp, level };
  };

  const playPropAnimation = (emoji: string, mode: "feed" | "ball") => {
    if (!flyingPropRef.current) return;
    const el = flyingPropRef.current;
    el.textContent = emoji;
    gsap.killTweensOf(el);
    if (mode === "feed") {
      // Food flies from bottom into mascot's mouth and disappears
      gsap.fromTo(
        el,
        { x: 0, y: 95, opacity: 1, scale: 1.6, rotation: -20 },
        {
          x: 0,
          y: -5,
          scale: 0.25,
          rotation: 18,
          opacity: 0,
          duration: 0.65,
          ease: "power2.in",
          onComplete: () => spawnBurst(["✨", "😋", "💖"]),
        }
      );
    } else {
      // Ball bounces back and forth across the mascot
      gsap.fromTo(
        el,
        { x: -110, y: -40, opacity: 1, scale: 1.4, rotation: 0 },
        {
          keyframes: [
            { x: -65, y: 55, rotation: 140, duration: 0.28, ease: "power2.in" },
            { x: -10, y: -55, rotation: 280, duration: 0.3, ease: "power2.out" },
            { x: 55, y: 55, rotation: 420, duration: 0.28, ease: "power2.in" },
            { x: 110, y: -20, rotation: 560, opacity: 0, duration: 0.35, ease: "power2.out" },
          ],
        }
      );
    }
  };

  const animatePet = (mode: "pet" | "eat" | "ball" | "dance" | "sleep") => {
    if (!petWrapRef.current) return;
    gsap.killTweensOf(petWrapRef.current);
    if (mode === "eat") {
      gsap.fromTo(
        petWrapRef.current,
        { scaleX: 1, scaleY: 1, y: 0 },
        {
          keyframes: [
            { scaleX: 1.12, scaleY: 0.9, duration: 0.14 },
            { scaleX: 0.94, scaleY: 1.1, y: -8, duration: 0.14 },
            { scaleX: 1.1, scaleY: 0.92, y: 0, duration: 0.14 },
            { scaleX: 1, scaleY: 1, duration: 0.18 },
          ],
          delay: 0.35,
          ease: "power2.out",
        }
      );
    } else if (mode === "ball") {
      gsap.fromTo(
        petWrapRef.current,
        { x: 0, y: 0, rotation: 0 },
        {
          keyframes: [
            { x: -30, y: -26, rotation: -12, duration: 0.26, ease: "power2.out" },
            { x: 0, y: 0, rotation: 0, duration: 0.22, ease: "bounce.out" },
            { x: 32, y: -28, rotation: 12, duration: 0.26, ease: "power2.out" },
            { x: 0, y: 0, rotation: 0, duration: 0.24, ease: "bounce.out" },
          ],
        }
      );
    } else if (mode === "dance") {
      gsap.fromTo(
        petWrapRef.current,
        { rotation: 0, y: 0, scale: 1 },
        {
          keyframes: [
            { rotation: -16, y: -14, scale: 1.06, duration: 0.18 },
            { rotation: 16, y: 0, scale: 0.96, duration: 0.18 },
            { rotation: -16, y: -16, scale: 1.08, duration: 0.18 },
            { rotation: 16, y: 0, scale: 0.96, duration: 0.18 },
            { rotation: 360, y: -10, scale: 1.05, duration: 0.42, ease: "back.out(1.7)" },
            { rotation: 0, y: 0, scale: 1, duration: 0.01 },
          ],
        }
      );
    } else if (mode === "pet") {
      gsap.fromTo(
        petWrapRef.current,
        { scaleX: 1, scaleY: 1, rotation: 0 },
        {
          keyframes: [
            { scaleX: 1.12, scaleY: 0.88, rotation: -5, duration: 0.16 },
            { scaleX: 0.96, scaleY: 1.06, rotation: 5, duration: 0.16 },
            { scaleX: 1.08, scaleY: 0.92, rotation: -3, duration: 0.14 },
            { scaleX: 1, scaleY: 1, rotation: 0, duration: 0.2 },
          ],
        }
      );
    } else {
      gsap.fromTo(
        petWrapRef.current,
        { y: 0, scaleY: 1 },
        { y: 10, scaleY: 0.9, duration: 0.65, yoyo: true, repeat: 2, ease: "sine.inOut" }
      );
    }
  };

  const feed = (food: (typeof FOODS)[number]) => {
    setSleeping(false);
    const next = gainXp(
      {
        ...stats,
        hunger: clamp(stats.hunger + food.hunger),
        happiness: clamp(stats.happiness + food.happiness),
      },
      food.xp
    );
    persistStats(next);
    playPetSound("eat", soundOn);
    playPropAnimation(food.emoji, "feed");
    animatePet("eat");
    setMoodText(`Nom nom! ${food.label.slice(2).trim()} enak banget~ makasih! (+${food.xp} XP)`);
  };

  const play = (action: "pet" | "ball" | "dance") => {
    setSleeping(false);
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

    if (action === "pet") {
      playPetSound("pet", soundOn);
      animatePet("pet");
      spawnBurst(["💕", "💖", "💗", "✨"]);
      setMoodText(`Hehe geli~ makasih udah elus ${prefs.name}! 💕`);
    } else if (action === "ball") {
      playPetSound("ball", soundOn);
      playPropAnimation("🎾", "ball");
      animatePet("ball");
      spawnBurst(["🎾", "⭐", "✨"]);
      setMoodText(`Yeay main tangkap bola! Seru banget! 🎾`);
    } else {
      playPetSound("dance", soundOn);
      animatePet("dance");
      spawnBurst(["🎵", "🎶", "💃", "✨", "💖"]);
      setMoodText(`♪ Joget dulu biar nggak stres kerja! ♪ 💃`);
    }
  };

  const nap = () => {
    setSleeping(true);
    const next = gainXp(
      {
        ...stats,
        energy: clamp(stats.energy + 35),
        happiness: clamp(stats.happiness + 5),
      },
      5
    );
    persistStats(next);
    playPetSound("sleep", soundOn);
    animatePet("sleep");
    spawnBurst(["💤", "🌙", "Zzz", "⭐"]);
    setMoodText(`Zzz… tidur sebentar bikin ${prefs.name} seger lagi! 🌙`);
    setTimeout(() => setSleeping(false), 2600);
  };

  const addReminder = (text: string, time: string) => {
    const clean = text.trim();
    if (!clean) return notify("err", "Tulis dulu isi reminder-nya ya!");
    persistReminders([...reminders, { id: String(Date.now() + Math.random()), text: clean, time, done: false }]);
    setRemText("");
    playPetSound("reminder", soundOn);
    spawnBurst(["🔔", "✨"]);
    notify("ok", `${prefs.name} akan ingetin kamu jam ${time}!`);
    setMoodText(`Siap! Nanti ${prefs.name} ingetin "${clean}" jam ${time} yaa 🔔`);
  };

  const toggleReminder = (id: string) => {
    const target = reminders.find((r) => r.id === id);
    const next = reminders.map((r) => (r.id === id ? { ...r, done: !r.done } : r));
    persistReminders(next);
    if (target && !target.done) {
      const upgraded = gainXp({ ...stats, happiness: clamp(stats.happiness + 15) }, 20);
      persistStats(upgraded);
      animatePet("dance");
      spawnBurst(["🎉", "⭐", "💖", "+20 XP"]);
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
      <div
        className={`lg:col-span-3 p-6 rounded-3xl border space-y-5 text-center shadow-sm transition-colors duration-700 ${
          sleeping
            ? "bg-gradient-to-br from-indigo-950 via-slate-900 to-purple-950 border-indigo-700/60 text-indigo-100"
            : "bg-gradient-to-br from-pink-50/90 via-white to-sky-50/90 dark:from-[#1b1220] dark:via-[#151722] dark:to-[#101c28] border-pink-200/70 dark:border-sky-900/60"
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="text-left">
            <h2 className="text-lg font-bold bg-gradient-to-r from-pink-500 to-sky-400 bg-clip-text text-transparent">
              {prefs.name} <span className={`text-xs font-medium ${sleeping ? "text-indigo-300" : "text-slate-400"}`}>({prefs.personality})</span>
            </h2>
            <p className={`text-[11px] ${sleeping ? "text-indigo-300" : "text-slate-500"}`}>
              Level {stats.level} • {stats.xp}/100 XP
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setSoundOn((prev) => !prev)}
              className="text-xs px-2.5 py-1.5 rounded-full bg-white/80 dark:bg-[#11131d] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-400"
              title="Toggle sound effects"
            >
              {soundOn ? "🔊 Sound" : "🔇 Mute"}
            </button>
            <button
              onClick={() => setShowWardrobe(!showWardrobe)}
              className="text-xs px-3 py-1.5 rounded-full bg-white/80 dark:bg-[#11131d] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-pink-400"
            >
              🎀 Lemari Baju
            </button>
          </div>
        </div>

        {/* Speech Bubble */}
        <div className="inline-block max-w-md px-4 py-2 rounded-2xl bg-white/90 dark:bg-[#11131d] border border-pink-200/70 dark:border-sky-800/70 text-xs sm:text-sm text-slate-700 dark:text-slate-200 shadow-sm">
          {moodText}
        </div>

        {/* Animated Stage */}
        <div ref={stageRef} className="relative py-4 flex items-center justify-center min-h-[210px] overflow-hidden">
          {/* Particles */}
          {particles.map((p) => (
            <div
              key={p.id}
              className="siki-fx-particle pointer-events-none absolute top-1/2 left-1/2 text-2xl font-bold z-20 select-none"
              style={{ marginLeft: p.x, marginTop: p.y - 35 }}
            >
              {p.emoji}
            </div>
          ))}

          {/* Flying Food / Bouncing Ball */}
          <div
            ref={flyingPropRef}
            className="pointer-events-none absolute top-1/2 left-1/2 -ml-4 -mt-4 text-3xl opacity-0 z-30 select-none"
          />

          {/* Mascot */}
          <div ref={petWrapRef} className="relative z-10">
            <SikiMascot size={175} prefs={prefs} sleeping={sleeping} onClick={() => play("pet")} />
          </div>
        </div>

        {/* Wardrobe Drawer */}
        {showWardrobe && (
          <div className="p-3 rounded-2xl bg-white/85 dark:bg-[#11131d] border border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-2 text-left text-slate-800 dark:text-slate-100">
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
              <div className={`flex justify-between text-[11px] ${sleeping ? "text-indigo-200" : "text-slate-600 dark:text-slate-300"}`}>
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
                className="px-3 py-1.5 rounded-full text-xs font-medium bg-white dark:bg-[#11131d] text-slate-700 dark:text-slate-200 border border-pink-200 dark:border-pink-900/60 hover:bg-pink-50 dark:hover:bg-pink-950/40 active:scale-95 transition"
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Play / Care Buttons */}
        <div className="flex flex-wrap justify-center gap-2 pt-1">
          <button onClick={() => play("pet")} className="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-sky-500 text-white text-xs font-medium active:scale-95 transition">
            🤗 Elus
          </button>
          <button onClick={() => play("ball")} className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#11131d] text-slate-700 dark:text-slate-200 text-xs font-medium hover:border-sky-400 active:scale-95 transition">
            🎾 Main Bola
          </button>
          <button onClick={() => play("dance")} className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#11131d] text-slate-700 dark:text-slate-200 text-xs font-medium hover:border-pink-400 active:scale-95 transition">
            💃 Joget
          </button>
          <button onClick={nap} className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#11131d] text-slate-700 dark:text-slate-200 text-xs font-medium hover:border-sky-400 active:scale-95 transition">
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

        {pendingIssuesCount > 0 && (
          <div className="p-3 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 text-xs text-amber-800 dark:text-amber-200">
            Psst! Ada <strong>{pendingIssuesCount}</strong> catatan <code>issue</code> di SIKI yang belum beres~ jangan lupa dicek ya!
          </div>
        )}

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
          <p className="text-[11px] text-center text-slate-400">{pendingRemCount} reminder aktif menunggumu!</p>
        )}
      </div>
    </div>
  );
}
