/**
 * Scanlines
 * Props:
 *   opacity       — number 0–1, default 0.35
 *   lineHeight    — total px per line pair, default 4
 *   darkLineSize  — px of the dark line, default 2
 *   color         — rgba string, default rgba(0,0,0,0.35)
 *   style         — extra inline styles
 *   className
 *
 * Usage:
 *   <Scanlines opacity={0.4} />
 *
 * Example as fullscreen overlay:
 *   <Scanlines style={{ position:'fixed', inset:0, width:'100%', height:'100%', zIndex:5 }} />
 *
 * Example on a specific element — wrap it:
 *   <div style={{ position:'relative' }}>
 *     <img src="..." />
 *     <Scanlines style={{ position:'absolute', inset:0 }} />
 *   </div>
 */

export default function Scanlines({
  opacity      = 0.3,
  lineHeight   = 5,
  darkLineSize = 2,
  softness     = 1,   // 0 = резкие края, 1 = максимально мягкие
  color        = "rgba(0, 0, 0, 0.35)",
  style        = {},
  className    = "",
}) {
  const fade = (darkLineSize / 2) * softness;   // px размытия с каждой стороны

  const bg = `repeating-linear-gradient(
    to bottom,
    transparent                     0px,
    transparent                     ${darkLineSize - fade}px,
    ${color}                        ${darkLineSize + fade}px,
    ${color}                        ${lineHeight - fade}px,
    transparent                     ${lineHeight + fade}px
  )`;

  return (
    <div
      className={className}
      style={{
        background:    bg,
        opacity,
        pointerEvents: "none",
        ...style,
      }}
    />
  );
}