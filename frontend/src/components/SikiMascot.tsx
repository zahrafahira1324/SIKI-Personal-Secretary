"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

export default function SikiMascot({ size = 120 }: { size?: number }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const orbRef = useRef<SVGGElement>(null);
  const leftEyeRef = useRef<SVGGElement>(null);
  const rightEyeRef = useRef<SVGGElement>(null);
  const note1Ref = useRef<SVGGElement>(null);
  const note2Ref = useRef<SVGGElement>(null);
  const plus1Ref = useRef<SVGGElement>(null);
  const plus2Ref = useRef<SVGGElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Idle floating orb
      gsap.to(orbRef.current, {
        y: -6,
        duration: 2.4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      // Floating notes & sparkles
      gsap.to(note1Ref.current, { y: -8, rotation: -6, duration: 2.8, repeat: -1, yoyo: true, ease: "sine.inOut" });
      gsap.to(note2Ref.current, { y: 7, rotation: 6, duration: 3.1, repeat: -1, yoyo: true, ease: "sine.inOut" });
      gsap.to(plus1Ref.current, { y: -5, scale: 1.15, duration: 1.9, repeat: -1, yoyo: true, ease: "sine.inOut" });
      gsap.to(plus2Ref.current, { y: 5, scale: 1.15, duration: 2.2, repeat: -1, yoyo: true, ease: "sine.inOut" });

      // Auto-blink
      const blink = () => {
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

      // Eye tracking cursor
      const lx = gsap.quickTo(leftEyeRef.current, "x", { duration: 0.25, ease: "power2.out" });
      const ly = gsap.quickTo(leftEyeRef.current, "y", { duration: 0.25, ease: "power2.out" });
      const rx = gsap.quickTo(rightEyeRef.current, "x", { duration: 0.25, ease: "power2.out" });
      const ry = gsap.quickTo(rightEyeRef.current, "y", { duration: 0.25, ease: "power2.out" });

      const onMove = (e: MouseEvent) => {
        if (!rootRef.current) return;
        const rect = rootRef.current.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = Math.max(-5, Math.min(5, (e.clientX - cx) / 60));
        const dy = Math.max(-4, Math.min(4, (e.clientY - cy) / 60));
        lx(dx);
        ly(dy);
        rx(dx);
        ry(dy);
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
    gsap.fromTo(orbRef.current, { scale: 1 }, { scale: 1.08, duration: 0.2, yoyo: true, repeat: 1, ease: "back.out(2)" });
  };

  return (
    <div ref={rootRef} onMouseEnter={handleHover} className="inline-flex items-center justify-center select-none cursor-pointer">
      <svg width={size} height={size} viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="sikiOrbGrad" cx="32%" cy="28%" r="75%">
            <stop offset="0%" stopColor="#fbcfe8" />
            <stop offset="45%" stopColor="#f472b6" />
            <stop offset="100%" stopColor="#38bdf8" />
          </radialGradient>
        </defs>

        {/* Left + sparkle */}
        <g ref={plus1Ref} transform="translate(22, 52)">
          <rect x="6" y="0" width="4" height="16" rx="2" fill="#f472b6" />
          <rect x="0" y="6" width="16" height="4" rx="2" fill="#f472b6" />
        </g>

        {/* Main Orb */}
        <g ref={orbRef}>
          <circle cx="90" cy="92" r="52" fill="url(#sikiOrbGrad)" />
          {/* Glossy highlight */}
          <ellipse cx="70" cy="62" rx="16" ry="8" transform="rotate(-25 70 62)" fill="white" fillOpacity="0.45" />
          {/* Rosy cheeks */}
          <ellipse cx="64" cy="100" rx="7" ry="4" fill="#fb7185" fillOpacity="0.55" />
          <ellipse cx="116" cy="100" rx="7" ry="4" fill="#fb7185" fillOpacity="0.55" />
          {/* Eyes */}
          <g ref={leftEyeRef}>
            <ellipse cx="73" cy="88" rx="6.5" ry="8" fill="#0f172a" />
            <circle cx="71" cy="85" r="2.2" fill="white" />
          </g>
          <g ref={rightEyeRef}>
            <ellipse cx="107" cy="88" rx="6.5" ry="8" fill="#0f172a" />
            <circle cx="105" cy="85" r="2.2" fill="white" />
          </g>
          {/* Smile */}
          <path d="M82 100 Q90 109 98 100" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        </g>

        {/* Floating Note Left */}
        <g ref={note1Ref} transform="translate(24, 108) rotate(-14)">
          <rect width="26" height="32" rx="4" fill="#fef3c7" stroke="#f59e0b" strokeOpacity="0.35" />
          <line x1="5" y1="9" x2="20" y2="9" stroke="#d97706" strokeWidth="2" strokeLinecap="round" />
          <line x1="5" y1="15" x2="18" y2="15" stroke="#d97706" strokeWidth="2" strokeLinecap="round" />
          <line x1="5" y1="21" x2="15" y2="21" stroke="#d97706" strokeWidth="2" strokeLinecap="round" />
        </g>

        {/* Floating Note Right */}
        <g ref={note2Ref} transform="translate(128, 56) rotate(12)">
          <rect width="24" height="30" rx="4" fill="#fef3c7" stroke="#f59e0b" strokeOpacity="0.35" />
          <line x1="5" y1="8" x2="19" y2="8" stroke="#d97706" strokeWidth="2" strokeLinecap="round" />
          <line x1="5" y1="14" x2="17" y2="14" stroke="#d97706" strokeWidth="2" strokeLinecap="round" />
          <line x1="5" y1="20" x2="14" y2="20" stroke="#d97706" strokeWidth="2" strokeLinecap="round" />
        </g>

        {/* Right + sparkle */}
        <g ref={plus2Ref} transform="translate(136, 108)">
          <rect x="6" y="0" width="4" height="16" rx="2" fill="#f472b6" />
          <rect x="0" y="6" width="16" height="4" rx="2" fill="#f472b6" />
        </g>
      </svg>
    </div>
  );
}
