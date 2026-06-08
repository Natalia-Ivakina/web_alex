/**
 * ScreenGlow — uniform glow across the entire screen on top of CRT effects
 *
 * Simulates phosphor glow of a vintage CRT monitor:
 *   - uniform semi-transparent color layer on top of all effects
 *   - every pixel of noise, scanlines and grain "glows" equally
 *   - optional slow pulse (voltage instability)
 *
 * DOES NOT BREAK LAYOUT — position:fixed, pointer-events:none
 *
 * Props:
 *   color         — glow color, default "100,200,255" (RGB comma-separated)
 *                   blue CRT:            "100,200,255"
 *                   green phosphor:      "80,255,120"
 *                   warm amber:          "255,180,60"
 *                   white:               "255,255,255"
 *   intensity     — base intensity 0–1, default 0.08
 *                   0.03–0.06  — barely visible
 *                   0.07–0.12  — standard glow
 *                   0.15–0.25  — bright screen
 *   pulse         — enable pulsing, default true
 *   pulseSpeed    — pulse period in seconds, default 3
 *   pulseDepth    — pulse depth 0–1, default 0.3
 *                   0.1 — almost unnoticeable
 *                   0.3 — soft (default)
 *                   0.6 — strong
 *   zIndex        — default 20
 *
 * Example stack:
 *   zIndex 1  — TVNoise
 *   zIndex 2  — CRTPhosphor  (mixBlendMode screen)
 *   zIndex 3  — Scanlines
 *   zIndex 4  — Grain
 *   zIndex 20 — ScreenGlow   ← uniformly lights up everything below
 *   zIndex 30 — content
 *
 * Usage:
 *   <ScreenGlow color="100,200,255" intensity={0.08} pulse={true} />
 */

import { useEffect, useRef, useState } from "react";

export default function ScreenGlow({
  color      = "100,200,255",
  blurRadius = 0.6,       // px
  brightness = 1.2,
  tint       = 0.09,
  pulse      = true,
  pulseSpeed = 2,
  pulseDepth = 0.25,
  zIndex     = -1,
}) {
  const [bright, setBright] = useState(1);
  const rafRef = useRef(null);
  const t0Ref  = useRef(null);

  useEffect(() => {
    if (!pulse) { setBright(1); return; }
    const period = pulseSpeed * 1000;
    const tick = (now) => {
      if (!t0Ref.current) t0Ref.current = now;
      const elapsed = now - t0Ref.current;
      const base  = Math.sin((elapsed / period) * Math.PI * 2);
      const noise = Math.sin((elapsed / (period * 0.37)) * Math.PI * 2) * 0.15
                  + Math.sin((elapsed / (period * 0.13)) * Math.PI * 2) * 0.05;
      const raw = (base + noise) * 0.5 + 0.5;
      setBright(1 - pulseDepth + raw * pulseDepth);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [pulse, pulseSpeed, pulseDepth]);

  // blur
  const currentBlur   = blurRadius * bright;
  const currentBright = 1 + (brightness - 1) * bright;

  return (
    <div
      aria-hidden="true"
      style={{
        position:      "fixed",
        inset:         0,
        pointerEvents: "none",
        zIndex,

        backdropFilter: `blur(${currentBlur}px) brightness(${currentBright})`,
        WebkitBackdropFilter: `blur(${currentBlur}px) brightness(${currentBright})`,

        background: `rgba(${color}, ${tint * bright})`,
      }}
    />
  );
}