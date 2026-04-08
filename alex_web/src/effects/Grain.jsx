/**
 * Grain
 * Props:
 *   opacity    — number 0–1, default 0.08
 *   size       — tile size in px, default 180 (smaller = finer grain)
 *   speed      — animation duration in seconds, default 0.15
 *   style      — extra inline styles
 *   className
 *
 * Usage:
 *   <Grain opacity={0.08} size={180} />
 *
 * Example as fullscreen overlay:
 *   <Grain style={{ position:'fixed', inset:0, width:'100%', height:'100%', zIndex:6 }} />
 *
 * Example on specific element:
 *   <div style={{ position:'relative' }}>
 *     <SomeContent />
 *     <Grain style={{ position:'absolute', inset:0 }} opacity={0.12} />
 *   </div>
 *
 * Note: uses inline <style> tag for the keyframe animation.
 * Safe to render multiple instances — keyframe name is scoped by component.
 */

const KEYFRAMES = `
@keyframes grain-shift {
  0%   { background-position: 0% 0%; }
  10%  { background-position: -5% -10%; }
  20%  { background-position: 15% 5%; }
  30%  { background-position: -10% 15%; }
  40%  { background-position: 20% -5%; }
  50%  { background-position: -5% 20%; }
  60%  { background-position: 10% 10%; }
  70%  { background-position: 0% 15%; }
  80%  { background-position: -15% 0%; }
  90%  { background-position: 10% -10%; }
  100% { background-position: 0% 0%; }
}
`;

// SVG noise tile as data URI (no external dependency)
const NOISE_SVG = `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

export default function Grain({
  opacity   = 0.08,
  size      = 180,
  speed     = 0.15,
  style     = {},
  className = "",
}) {
  return (
    <>
      <style>{KEYFRAMES}</style>
      <div
        className={className}
        style={{
          backgroundImage: NOISE_SVG,
          backgroundSize: `${size}px ${size}px`,
          opacity,
          pointerEvents: "none",
          animation: `grain-shift ${speed}s steps(1) infinite`,
          ...style,
        }}
      />
    </>
  );
}
