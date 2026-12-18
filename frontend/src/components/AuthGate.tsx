"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

const API_BASE = "http://127.0.0.1:8000";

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

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".gsap-stagger", {
        y: 28,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: "power3.out",
      });
      gsap.to(orb1Ref.current, {
        x: 40,
        y: -30,
        duration: 5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
      gsap.to(orb2Ref.current, {
        x: -35,
        y: 35,
        duration: 6,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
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
    <div ref={cardRef} className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-rose-50 via-white to-rose-100 dark:from-[#160b10] dark:via-[#1f1016] dark:to-[#2b141e] p-4">
      <div ref={orb1Ref} className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-rose-300/30 dark:bg-rose-600/20 blur-3xl" />
      <div ref={orb2Ref} className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-pink-300/30 dark:bg-pink-600/20 blur-3xl" />

      <div className="relative z-10 w-full max-w-md rounded-2xl bg-white/80 dark:bg-[#24161c]/85 backdrop-blur-xl border border-rose-200/80 dark:border-rose-900/60 shadow-2xl p-8">
        <div className="gsap-stagger text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-roseBrand-600 text-white font-bold text-xl shadow-lg shadow-rose-500/30 mb-3">
            S
          </div>
          <h1 className="text-2xl font-bold text-roseBrand-700 dark:text-rose-300">SIKI Secretary</h1>
          <p className="text-xs text-slate-500 dark:text-rose-200/70 mt-1">
            Personal, Local-First Project Memory
          </p>
        </div>

        <div className="gsap-stagger flex rounded-xl bg-rose-100/70 dark:bg-rose-950/50 p-1 mb-6">
          <button
            type="button"
            onClick={() => switchMode("login")}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition ${
              mode === "login" ? "bg-roseBrand-600 text-white shadow" : "text-roseBrand-700 dark:text-rose-200"
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => switchMode("register")}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition ${
              mode === "register" ? "bg-roseBrand-600 text-white shadow" : "text-roseBrand-700 dark:text-rose-200"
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
              <label className="block text-xs font-medium text-slate-600 dark:text-rose-200 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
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
            className="w-full py-2.5 rounded-xl bg-roseBrand-600 hover:bg-roseBrand-700 text-white text-sm font-semibold shadow-lg shadow-rose-500/25 transition disabled:opacity-60"
          >
            {loading ? "Please wait..." : mode === "login" ? "Sign In to SIKI" : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}
