"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

export type MascotPrefs = {
  name: string;
  personality: "Cheerful" | "Calm" | "Genius" | "Sassy";
  headwear: "none" | "ribbon" | "crown" | "cat_ears" | "beret";
  outfit: "none" | "bowtie" | "scarf" | "hoodie";
};

export const DEFAULT_MASCOT_PREFS: MascotPrefs = {
  name: "Siki",
  personality: "Cheerful",
  headwear: "none",
  outfit: "none",
};

export default function SikiMascot({
  size = 120,
  prefs = DEFAULT_MASCOT_PREFS,
  sleeping = false,
  onClick,
}: {
  size?: number;
  prefs?: MascotPrefs;
  sleeping?: boolean;
  onClick?: () => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const auraRef = useRef<HTMLDivElement>(null);
  const orbRef = useRef<SVGGElement>(null);
  const leftEyeRef = useRef<SVGGElement>(null);
  const rightEyeRef = useRef<SVGGElement>(null);
  const note1Ref = useRef<SVGGElement>(null);
  const note2Ref = useRef<SVGGElement>(null);
  const plus1Ref = useRef<SVGGElement>(null);
  const plus2Ref = useRef<SVGGElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to(orbRef.current, { y: -6, duration: 2.4, repeat: -1, yoyo: true, ease: "sine.inOut" });
      gsap.to(note1Ref.current, { y: -8, rotation: -6, duration: 2.8, repeat: -1, yoyo: true, ease: "sine.inOut" });
      gsap.to(note2Ref.current, { y: 7, rotation: 6, duration: 3.1, repeat: -1, yoyo: true, ease: "sine.inOut" });
      gsap.to(plus1Ref.current, { y: -5, scale: 1.15, duration: 1.9, repeat: -1, yoyo: true, ease: "sine.inOut" });
      gsap.to(plus2Ref.current, { y: 5, scale: 1.15, duration: 2.2, repeat: -1, yoyo: true, ease: "sine.inOut" });

      const blink = () => {
        if (!leftEyeRef.current || !rightEyeRef.current) return;
        gsap.to([leftEyeRef.current, rightEyeRef.current], {
          scaleY: 0.1,
          transformOrigin: "center",
          duration: 0.08,
          yoyo: true,
          repeat: 1,
          ease: "power1.inOut",
        });
      };
      const blinkInterval = setInterval(blink, 3600);

      const lx = leftEyeRef.current ? gsap.quickTo(leftEyeRef.current, "x", { duration: 0.25, ease: "power2.out" }) : null;
      const ly = leftEyeRef.current ? gsap.quickTo(leftEyeRef.current, "y", { duration: 0.25, ease: "power2.out" }) : null;
      const rx = rightEyeRef.current ? gsap.quickTo(rightEyeRef.current, "x", { duration: 0.25, ease: "power2.out" }) : null;
      const ry = rightEyeRef.current ? gsap.quickTo(rightEyeRef.current, "y", { duration: 0.25, ease: "power2.out" }) : null;
      const tiltX = gsap.quickTo(rootRef.current, "rotationY", { duration: 0.45, ease: "power3.out" });
      const tiltY = gsap.quickTo(rootRef.current, "rotationX", { duration: 0.45, ease: "power3.out" });

      if (auraRef.current) {
        gsap.to(auraRef.current, { scale: 1.12, opacity: 0.75, duration: 2.6, repeat: -1, yoyo: true, ease: "sine.inOut" });
      }

      const onMove = (e: MouseEvent) => {
        if (!rootRef.current) return;
        const rect = rootRef.current.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = Math.max(-5, Math.min(5, (e.clientX - cx) / 60));
        const dy = Math.max(-4, Math.min(4, (e.clientY - cy) / 60));
        lx?.(dx);
        ly?.(dy);
        rx?.(dx);
        ry?.(dy);
        tiltX(Math.max(-12, Math.min(12, (e.clientX - cx) / 28)));
        tiltY(Math.max(-12, Math.min(12, -(e.clientY - cy) / 28)));
      };

      window.addEventListener("mousemove", onMove);
      return () => {
        clearInterval(blinkInterval);
        window.removeEventListener("mousemove", onMove);
      };
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const handleHover = () => {
    gsap.fromTo(orbRef.current, { scale: 1 }, { scale: 1.09, duration: 0.22, yoyo: true, repeat: 1, ease: "back.out(2.4)" });
    if (auraRef.current) {
      gsap.to(auraRef.current, { scale: 1.25, opacity: 0.95, duration: 0.3, ease: "power2.out" });
    }
  };

  const handleLeave = () => {
    if (rootRef.current) {
      gsap.to(rootRef.current, { rotationX: 0, rotationY: 0, duration: 0.6, ease: "elastic.out(1, 0.5)" });
    }
    if (auraRef.current) {
      gsap.to(auraRef.current, { scale: 1.0, opacity: 0.5, duration: 0.4, ease: "power2.out" });
    }
  };

  const handleClick = () => {
    if (orbRef.current) {
      gsap.fromTo(
        orbRef.current,
        { scaleX: 1.16, scaleY: 0.86 },
        { scaleX: 1, scaleY: 1, duration: 0.45, ease: "elastic.out(1.2, 0.4)", transformOrigin: "center" }
      );
    }
    onClick?.();
  };

  return (
    <div
      ref={rootRef}
      onMouseEnter={handleHover}
      onMouseLeave={handleLeave}
      onClick={handleClick}
      style={{ transformStyle: "preserve-3d", perspective: 600 }}
      className="relative inline-flex items-center justify-center select-none cursor-pointer"
      title={onClick ? `Customize ${prefs.name}` : prefs.name}
    >
      <div
        ref={auraRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-2 rounded-full blur-xl opacity-50"
        style={{
          background:
            "radial-gradient(circle, rgba(244,114,182,0.55) 0%, rgba(167,139,250,0.35) 55%, rgba(56,189,248,0.2) 100%)",
        }}
      />
      <svg width={size} height={size} viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" className="overflow-visible">
        <defs>
          <radialGradient id="sikiOrbGrad" cx="32%" cy="28%" r="75%">
            <stop offset="0%" stopColor="#fbcfe8" />
            <stop offset="45%" stopColor="#f472b6" />
            <stop offset="100%" stopColor="#38bdf8" />
          </radialGradient>
        </defs>

        <g ref={plus1Ref} transform="translate(22, 52)">
          <rect x="6" y="0" width="4" height="16" rx="2" fill="#f472b6" />
          <rect x="0" y="6" width="16" height="4" rx="2" fill="#f472b6" />
        </g>

        <g ref={orbRef}>
          {/* Cat Ears (behind orb) */}
          {prefs.headwear === "cat_ears" && (
            <g>
              <path d="M50 56 L42 24 L72 44 Z" fill="#f472b6" />
              <path d="M52 50 L47 31 L65 44 Z" fill="#fbcfe8" />
              <path d="M130 56 L138 24 L108 44 Z" fill="#38bdf8" />
              <path d="M128 50 L133 31 L115 44 Z" fill="#bae6fd" />
            </g>
          )}

          <circle cx="90" cy="92" r="52" fill="url(#sikiOrbGrad)" />
          <ellipse cx="70" cy="62" rx="16" ry="8" transform="rotate(-25 70 62)" fill="white" fillOpacity="0.45" />
          <ellipse cx="64" cy="100" rx="7" ry="4" fill="#fb7185" fillOpacity="0.55" />
          <ellipse cx="116" cy="100" rx="7" ry="4" fill="#fb7185" fillOpacity="0.55" />

          {/* Eyes */}
          {sleeping ? (
            <g>
              <path d="M66 88 Q73 95 80 88" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              <path d="M100 88 Q107 95 114 88" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            </g>
          ) : (
            <>
              <g ref={leftEyeRef}>
                <ellipse cx="73" cy="88" rx="6.5" ry="8" fill="#0f172a" />
                <circle cx="71" cy="85" r="2.2" fill="white" />
              </g>
              <g ref={rightEyeRef}>
                <ellipse cx="107" cy="88" rx="6.5" ry="8" fill="#0f172a" />
                <circle cx="105" cy="85" r="2.2" fill="white" />
              </g>
            </>
          )}

          {/* Mouth */}
          {sleeping ? (
            <circle cx="90" cy="102" r="3" fill="#0f172a" />
          ) : (
            <path d="M82 100 Q90 109 98 100" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          )}

          {/* Headwear (on top of orb) */}
          {prefs.headwear === "ribbon" && (
            <g transform="translate(72, 28)">
              <path d="M18 14 L2 4 L2 24 Z" fill="#ec4899" />
              <path d="M18 14 L34 4 L34 24 Z" fill="#ec4899" />
              <circle cx="18" cy="14" r="5" fill="#fbcfe8" />
            </g>
          )}
          {prefs.headwear === "crown" && (
            <path d="M68 42 L72 22 L84 34 L90 18 L96 34 L108 22 L112 42 Z" fill="#fbbf24" stroke="#d97706" strokeWidth="2" strokeLinejoin="round" />
          )}
          {prefs.headwear === "beret" && (
            <g>
              <ellipse cx="90" cy="40" rx="34" ry="12" fill="#0284c7" />
              <rect x="88" y="24" width="4" height="8" rx="2" fill="#0284c7" />
            </g>
          )}

          {/* Outfits */}
          {prefs.outfit === "bowtie" && (
            <g transform="translate(74, 126)">
              <path d="M16 10 L0 2 L0 18 Z" fill="#ec4899" />
              <path d="M16 10 L32 2 L32 18 Z" fill="#0ea5e9" />
              <circle cx="16" cy="10" r="4" fill="#ffffff" />
            </g>
          )}
          {prefs.outfit === "scarf" && (
            <g>
              <path d="M46 122 Q90 142 134 122 L130 134 Q90 152 50 134 Z" fill="#ec4899" />
              <rect x="96" y="130" width="14" height="22" rx="5" fill="#db2777" />
            </g>
          )}
          {prefs.outfit === "hoodie" && (
            <path d="M44 114 Q90 148 136 114 L132 138 Q90 156 48 138 Z" fill="#38bdf8" fillOpacity="0.9" />
          )}
        </g>

        <g ref={note1Ref} transform="translate(24, 108) rotate(-14)">
          <rect width="26" height="32" rx="4" fill="#fef3c7" stroke="#f59e0b" strokeOpacity="0.35" />
          <line x1="5" y1="9" x2="20" y2="9" stroke="#d97706" strokeWidth="2" strokeLinecap="round" />
          <line x1="5" y1="15" x2="18" y2="15" stroke="#d97706" strokeWidth="2" strokeLinecap="round" />
          <line x1="5" y1="21" x2="15" y2="21" stroke="#d97706" strokeWidth="2" strokeLinecap="round" />
        </g>

        <g ref={note2Ref} transform="translate(128, 56) rotate(12)">
          <rect width="24" height="30" rx="4" fill="#fef3c7" stroke="#f59e0b" strokeOpacity="0.35" />
          <line x1="5" y1="8" x2="19" y2="8" stroke="#d97706" strokeWidth="2" strokeLinecap="round" />
          <line x1="5" y1="14" x2="17" y2="14" stroke="#d97706" strokeWidth="2" strokeLinecap="round" />
          <line x1="5" y1="20" x2="14" y2="20" stroke="#d97706" strokeWidth="2" strokeLinecap="round" />
        </g>

        <g ref={plus2Ref} transform="translate(136, 108)">
          <rect x="6" y="0" width="4" height="16" rx="2" fill="#f472b6" />
          <rect x="0" y="6" width="16" height="4" rx="2" fill="#f472b6" />
        </g>
      </svg>
    </div>
  );
}
