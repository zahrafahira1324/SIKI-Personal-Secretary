"use client";

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    audioCtx = new AudioCtor();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  endFreq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = "sine",
  volume = 0.14
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  const now = ctx.currentTime + startOffset;
  osc.frequency.setValueAtTime(freq, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export type PetSoundKind = "eat" | "pet" | "ball" | "dance" | "sleep" | "levelup" | "reminder";

export function playPetSound(kind: PetSoundKind, enabled = true) {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;

  switch (kind) {
    case "eat":
      playTone(ctx, 320, 520, 0.0, 0.1, "triangle", 0.14);
      playTone(ctx, 380, 620, 0.14, 0.1, "triangle", 0.14);
      playTone(ctx, 440, 740, 0.28, 0.14, "sine", 0.12);
      break;
    case "pet":
      playTone(ctx, 523, 784, 0.0, 0.16, "sine", 0.12);
      playTone(ctx, 659, 988, 0.12, 0.22, "sine", 0.11);
      break;
    case "ball":
      playTone(ctx, 260, 520, 0.0, 0.12, "sine", 0.14);
      playTone(ctx, 300, 600, 0.28, 0.12, "sine", 0.13);
      playTone(ctx, 360, 720, 0.56, 0.14, "sine", 0.12);
      break;
    case "dance":
      playTone(ctx, 523, 523, 0.0, 0.12, "triangle", 0.12);
      playTone(ctx, 659, 659, 0.12, 0.12, "triangle", 0.12);
      playTone(ctx, 784, 784, 0.24, 0.12, "triangle", 0.12);
      playTone(ctx, 1046, 1046, 0.36, 0.26, "sine", 0.14);
      break;
    case "sleep":
      playTone(ctx, 440, 330, 0.0, 0.35, "sine", 0.09);
      playTone(ctx, 330, 246, 0.35, 0.45, "sine", 0.08);
      break;
    case "levelup":
      playTone(ctx, 523, 523, 0.0, 0.1, "triangle", 0.13);
      playTone(ctx, 659, 659, 0.1, 0.1, "triangle", 0.13);
      playTone(ctx, 784, 784, 0.2, 0.1, "triangle", 0.13);
      playTone(ctx, 1046, 1046, 0.3, 0.14, "triangle", 0.14);
      playTone(ctx, 1318, 1318, 0.44, 0.3, "sine", 0.14);
      break;
    case "reminder":
      playTone(ctx, 660, 880, 0.0, 0.14, "sine", 0.12);
      playTone(ctx, 880, 1175, 0.14, 0.22, "sine", 0.11);
      break;
  }
}
