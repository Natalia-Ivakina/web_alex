import { useEffect, useRef, useState } from "react";

/**
 * GlowText — text with bloom/glow effect, random flickering and optional grain
 *
 * Difference from GlitchText:
 *   GlitchText — sharp glitch hits, layer offset, chromatic aberration
 *   GlowText   — soft glow, slow organic flickering, bloom
 *
 * Props:
 *   text        — string (required)
 *   as          — HTML tag: "h1"|"h2"|"h3"|"p"|"span", default "h2"
 *   color       — text color, default "#fff"
 *   glowColor   — glow color, default "#fff"
 *                 warm:       "#ffcc88"
 *                 neon blue:  "#88ccff"
 *                 green:      "#88ffaa"
 *                 amber:      "#ffaa00"
 *   glowSize    — bloom intensity in px, default 40
 *                 10–20  = subtle glow
 *                 40–60  = noticeable bloom
 *                 80–120 = very bright, almost like a lamp
 *   flicker     — enable random flickering, default true
 *   flickerMin  — minimum brightness during flicker (0–1), default 0.75
 *                 lower = deeper brightness dips
 *   flickerSpeed— duration of one flicker in ms, default 800
 *                 200–400  = fast nervous flicker
 *                 800–1500 = slow organic (default)
 *                 2000+    = very slow, barely noticeable
 *   grain       — overlay grain on top of text, default false
 *   grainSize   — grain size in px, default 120
 *   grainOpacity— grain opacity, default 0.08
 *   fontSize    — CSS font-size, default "clamp(1.5rem, 5vw, 4rem)"
 *   fontWeight  — default 700
 *   letterSpacing— default "0.05em"
 *   style       — inline styles for the wrapper
 *   className
 *
 * Examples:
 *   <GlowText text="ALEX KIALEX" glowColor="#88ccff" glowSize={60} />
 *   <GlowText text="VFX REEL" glowColor="#ffaa00" flickerMin={0.6} flickerSpeed={600} />
 *   <GlowText text="2024" grain={true} grainOpacity={0.12} />
 *   <GlowText text="Motion" flicker={false} glowSize={80} glowColor="#88ffaa" />
 */

// SVG noise
const NOISE_SVG = `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

// CSS
const GRAIN_KEYFRAMES = `
@keyframes glow-grain-shift {
  0%   { background-position: 0% 0%; }
  20%  { background-position: 15% -10%; }
  40%  { background-position: -10% 20%; }
  60%  { background-position: 20% 10%; }
  80%  { background-position: -5% -15%; }
  100% { background-position: 0% 0%; }
}`;

export default function GlowText({
  text          = "YOUR TEXT",
  as: Tag       = "h2",
  color         = "#fff",
  glowColor     = "#fff",
  glowSize      = 40,
  flicker       = true,
  flickerMin    = 0.75,
  flickerSpeed  = 800,
  grain         = false,
  grainSize     = 120,
  grainOpacity  = 0.08,
  fontSize      = "clamp(1.5rem, 5vw, 4rem)",
  fontWeight    = 700,
  letterSpacing = "0.05em",
  style         = {},
  className     = "",
}) {

  const [brightness, setBrightness] = useState(1);

  const timerRef = useRef(null);

  useEffect(() => {
    if (!flicker) return;

    const pulse = () => {
      const next = flickerMin + Math.random() * (1 - flickerMin);
      setBrightness(next);

        // ±50% of flickerSpeed
      const jitter = flickerSpeed * 0.5;
      const delay  = flickerSpeed + (Math.random() * jitter * 2 - jitter);
      timerRef.current = setTimeout(pulse, delay);
    };

    timerRef.current = setTimeout(pulse, Math.random() * flickerSpeed);

    return () => clearTimeout(timerRef.current);
  }, [flicker, flickerMin, flickerSpeed]);

  const g  = glowSize;
  const b  = brightness;

  const shadow = [
    `0 0 ${g * 0.15}px ${glowColor}`,
    `0 0 ${g * 0.4}px  ${glowColor}`,
    `0 0 ${g * 0.8}px  ${glowColor}`,
    `0 0 ${g * 1.5}px  ${glowColor}`,
  ].join(", ");

  return (
    <>
      {grain && <style>{GRAIN_KEYFRAMES}</style>}

      <span
        className={className}
        style={{
          position:     "relative",
          display:      "inline-block",
          ...style,
        }}
      >
        <Tag
          style={{
            margin:        0,
            fontSize,
            fontWeight,
            letterSpacing,
            color,
            textTransform: "uppercase",
            textShadow:    shadow,

            opacity:       b,
            transition:    flicker
              ? `opacity ${flickerSpeed * 0.6}ms ease-in-out`
              : "none",
            display:       "block",
            position:      "relative",

            zIndex:        1,
          }}
        >
          {text}
        </Tag>

        {grain && (
          <span
            aria-hidden="true"
            style={{
              position:        "absolute",
              inset:           0,
              pointerEvents:   "none",
              zIndex:          2,
              opacity:         grainOpacity * b,
              backgroundImage: NOISE_SVG,
              backgroundSize:  `${grainSize}px ${grainSize}px`,
              animation:       "glow-grain-shift 0.15s steps(1) infinite",
              mixBlendMode:    "overlay",
            }}
          />
        )}
      </span>
    </>
  );
}
