"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import SikiMascot from "@/components/SikiMascot";

const API_BASE = "";

export type AuthUser = { id: string; username: string; email: string };

export default function AuthGate({ onSuccess }: { onSuccess: (user: AuthUser) => void }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const cardRef = useRef<HTMLDivElement>(null);
  const orb1Ref = useRef<HTMLDivElement>(null);
  const orb2Ref = useRef<HTMLDivElement>(null);
  const cursorGlowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".gsap-stagger",
        { y: 36, opacity: 0, scale: 0.96 },
        { y: 0, opacity: 1, scale: 1, duration: 0.8, stagger: 0.12, ease: "power3.out" }
      );
      gsap.to(orb1Ref.current, {
        x: 50,
        y: -40,
        scale: 1.1,
        duration: 4.5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
      gsap.to(orb2Ref.current, {
        x: -45,
        y: 45,
        scale: 1.1,
        duration: 5.5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
      if (cursorGlowRef.current) {
        const xTo = gsap.quickTo(cursorGlowRef.current, "x", { duration: 0.5, ease: "power3.out" });
        const yTo = gsap.quickTo(cursorGlowRef.current, "y", { duration: 0.5, ease: "power3.out" });
        const onMove = (e: MouseEvent) => {
          xTo(e.clientX - 160);
          yTo(e.clientY - 160);
        };
        window.addEventListener("mousemove", onMove);
        return () => window.removeEventListener("mousemove", onMove);
      }
    }, cardRef);
    return () => ctx.revert();
  }, []);

  const switchMode = (next: "login" | "register") => {
    setError("");
    setMode(next);
    gsap.fromTo(".gsap-form-body", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/api/v1/auth/login" : "/api/v1/auth/register";
      const body = mode === "login" ? { username, password } : { username, email, password };
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.detail || "Authentication failed");
      } else {
        localStorage.setItem("siki_user", JSON.stringify(data.user));
        localStorage.setItem("siki_token", data.token);
        onSuccess(data.user);
      }
    } catch {
      setError("Backend offline (pastikan port 8000 aktif)");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div ref={cardRef} className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-pink-100 via-sky-50 to-blue-100 dark:from-[#160b14] dark:via-[#121624] dark:to-[#0f172a] p-4">
      <div ref={cursorGlowRef} className="pointer-events-none fixed top-0 left-0 w-80 h-80 rounded-full bg-gradient-to-r from-pink-400/30 to-sky-400/30 blur-3xl z-0" />
      <div ref={orb1Ref} className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-pink-400/35 dark:bg-pink-500/25 blur-3xl" />
      <div ref={orb2Ref} className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-sky-400/35 dark:bg-sky-500/25 blur-3xl" />

      <div className="relative z-10 w-full max-w-md rounded-2xl bg-white/80 dark:bg-[#1e1b2e]/85 backdrop-blur-xl border border-pink-200/80 dark:border-sky-900/60 shadow-2xl p-8">
        <div className="gsap-stagger text-center mb-6">
          <div className="mb-1">
            <SikiMascot size={110} />
          </div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-pink-600 to-sky-600 bg-clip-text text-transparent dark:from-pink-400 dark:to-sky-400">SIKI Secretary</h1>
          <p className="text-xs text-slate-500 dark:text-sky-200/70 mt-1">
            Personal, Local-First Project Memory
          </p>
        </div>

        <div className="gsap-stagger flex rounded-xl bg-gradient-to-r from-pink-100/80 to-sky-100/80 dark:bg-slate-900/60 p-1 mb-6">
          <button
            type="button"
            onClick={() => switchMode("login")}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition ${
              mode === "login" ? "bg-gradient-to-r from-pink-500 to-sky-500 text-white shadow" : "text-slate-700 dark:text-sky-200"
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => switchMode("register")}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition ${
              mode === "register" ? "bg-gradient-to-r from-pink-500 to-sky-500 text-white shadow" : "text-slate-700 dark:text-sky-200"
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="gsap-stagger gsap-form-body space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-rose-200 mb-1">
              {mode === "login" ? "Username or Email" : "Username"}
            </label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              placeholder="username"
              className="w-full px-3.5 py-2.5 rounded-xl border border-rose-200 dark:border-rose-800 bg-white dark:bg-[#1a1014] text-sm focus:outline-none focus:ring-2 focus:ring-roseBrand-500"
            />
          </div>

          {mode === "register" && (
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-rose-200 mb-1">Email (opsional)</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Opsional — kosongkan jika tidak perlu"
                className="w-full px-3.5 py-2.5 rounded-xl border border-rose-200 dark:border-rose-800 bg-white dark:bg-[#1a1014] text-sm focus:outline-none focus:ring-2 focus:ring-roseBrand-500"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-rose-200 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-xl border border-rose-200 dark:border-rose-800 bg-white dark:bg-[#1a1014] text-sm focus:outline-none focus:ring-2 focus:ring-roseBrand-500"
            />
          </div>

          {error && <p className="text-xs text-red-600 dark:text-red-400 font-medium">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-sky-500 hover:from-pink-600 hover:to-sky-600 text-white text-sm font-semibold shadow-lg shadow-pink-500/20 transition disabled:opacity-60"
          >
            {loading ? "Please wait..." : mode === "login" ? "Sign In to SIKI" : "Create Account"}
          </button>

          {mode === "login" && (
            <button
              type="button"
              onClick={async () => {
                if (!username.trim() || password.length < 6) {
                  setError("Isi Username & Password baru (min 6 karakter) lalu klik Lupa Password");
                  return;
                }
                setError("");
                const r = await fetch(`${API_BASE}/api/v1/auth/forgot-password`, {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ username: username.trim(), new_password: password }),
                });
                if (r.ok) {
                  setError("Password berhasil di-reset! Klik Sign In to SIKI.");
                } else {
                  const d = await r.json().catch(() => ({}));
                  setError(d.detail || "Gagal reset password");
                }
              }}
              className="w-full text-center text-xs text-pink-600 dark:text-pink-300 hover:underline pt-1"
            >
              Lupa Password? (Reset langsung dengan password baru di atas)
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
