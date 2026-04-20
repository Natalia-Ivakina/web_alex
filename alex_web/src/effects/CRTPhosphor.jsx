/**
 * CRTPhosphor — phosphor mask effect of an old CRT display
 *
 * Modes:
 *   "stripes" — vertical RGB stripes (Sony Trinitron, aperture grille)
 *   "dots"    — RGB dots in a checkerboard pattern (most consumer TVs)
 *   "pixels"  — large subpixels (arcade monitor, close-up CRT)
 *
 * Props:
 *   mode      — "stripes" | "dots" | "pixels", default "dots"
 *   cellSize  — size of one RGB cell in px, default 4
 *   gap       — spacing between cells in px, default 1
 *               0 = cells touch, no visible grid
 *               1 = thin grid, realistic
 *               2 = visible grid
 *               3+ = coarse grid like a very old TV
 *   radius    — corner rounding of cells, number 0–1 (fraction of cell size)
 *               0    = sharp rectangles
 *               0.2  = slightly rounded (realistic for most TVs)
 *               0.4  = noticeably rounded
 *               0.5  = capsule shape (full rounding on the short side)
 *               1.0  = maximum rounding = perfect oval/circle
 *               default: 0.35 — close to real phosphor look
 *   opacity   — effect opacity (0–1), default 0.5
 *   style     — additional inline styles
 *   className
 *
 * Recommended combinations:
 *   fine realistic:      cellSize=3, gap=1, radius=0.35
 *   old consumer TV:     cellSize=6, gap=2, radius=0.4
 *   Trinitron:           mode="stripes", cellSize=5, gap=2, radius=0.3
 *   arcade:              mode="pixels",  cellSize=8, gap=3, radius=0.2
 *   capsules:            cellSize=6, gap=2, radius=0.5
 */

//─── STRIPES
function makeStripesSVG(cellSize, gap, radius, opacity) {
  const c = cellSize;
  const g = gap;
  const o = opacity;
  const cg = c + g;
  const w = cg * 3;
  const h = c * 4;
  const rx = c * radius;
  const ry = c * radius * 0.3;

  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'>
  <rect width='${w}' height='${h}' fill='rgba(0,0,0,0.85)'/>
  <rect x='${g / 2}'        y='${g / 2}' width='${c}' height='${h - g}' rx='${rx}' ry='${ry}' fill='rgba(255,30,30,${o})'/>
  <rect x='${cg + g / 2}'     y='${g / 2}' width='${c}' height='${h - g}' rx='${rx}' ry='${ry}' fill='rgba(30,255,30,${o})'/>
  <rect x='${cg * 2 + g / 2}'   y='${g / 2}' width='${c}' height='${h - g}' rx='${rx}' ry='${ry}' fill='rgba(30,30,255,${o})'/>
</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

//─── DOTS
function makeDotsSVG(cellSize, gap, radius, opacity) {
  const c = cellSize;
  const g = gap;
  const o = opacity;
  const cg = c + g;
  const w = cg * 3;
  const h = cg * 2;
  const r = (c / 2) * radius;

  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'>
  <rect width='${w}' height='${h}' fill='rgba(0,0,0,0.85)'/>
  <!-- строка 1 -->
  <rect x='${g / 2}'         y='${g / 2}' width='${c}' height='${c}' rx='${r}' fill='rgba(255,40,40,${o})'/>
  <rect x='${cg + g / 2}'      y='${g / 2}' width='${c}' height='${c}' rx='${r}' fill='rgba(40,255,40,${o})'/>
  <rect x='${cg * 2 + g / 2}'    y='${g / 2}' width='${c}' height='${c}' rx='${r}' fill='rgba(40,40,255,${o})'/>
  <!-- строка 2: шахматный сдвиг -->
  <rect x='${-cg * 1.5 + g / 2}' y='${cg + g / 2}' width='${c}' height='${c}' rx='${r}' fill='rgba(255,40,40,${o})'/>
  <rect x='${-cg * 0.5 + g / 2}' y='${cg + g / 2}' width='${c}' height='${c}' rx='${r}' fill='rgba(40,255,40,${o})'/>
  <rect x='${cg * 0.5 + g / 2}'  y='${cg + g / 2}' width='${c}' height='${c}' rx='${r}' fill='rgba(40,40,255,${o})'/>
  <rect x='${cg * 1.5 + g / 2}'  y='${cg + g / 2}' width='${c}' height='${c}' rx='${r}' fill='rgba(255,40,40,${o})'/>
  <rect x='${cg * 2.5 + g / 2}'  y='${cg + g / 2}' width='${c}' height='${c}' rx='${r}' fill='rgba(40,255,40,${o})'/>
</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

//─── PIXELS
function makePixelsSVG(cellSize, gap, radius, opacity) {
  const c = cellSize;
  const g = gap;
  const o = opacity;
  const cg = c + g;
  const w = cg * 3;
  const h = cg * 2;
  const ph = h - g;
  const rx = (c / 2) * radius;
  const ry = (c / 2) * radius;

  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'>
  <rect width='${w}' height='${h}' fill='rgba(0,0,0,0.85)'/>
  <rect x='${g / 2}'       y='${g / 2}' width='${c}' height='${ph}' rx='${rx}' ry='${ry}' fill='rgba(255,30,30,${o})'/>
  <rect x='${cg + g / 2}'    y='${g / 2}' width='${c}' height='${ph}' rx='${rx}' ry='${ry}' fill='rgba(30,255,30,${o})'/>
  <rect x='${cg * 2 + g / 2}'  y='${g / 2}' width='${c}' height='${ph}' rx='${rx}' ry='${ry}' fill='rgba(30,30,255,${o})'/>
</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

//
export default function CRTPhosphor({
  mode = "pixels",
  cellSize = 5,
  gap = 0.5,
  radius = 0.7,
  opacity = 1,
  style = {},
  className = "",
}) {
  let bgImage, bgSize;
  const cg = cellSize + gap;

  if (mode === "stripes") {
    bgImage = makeStripesSVG(cellSize, gap, radius, opacity);
    bgSize = `${cg * 3}px ${cellSize * 4}px`;
  } else if (mode === "pixels") {
    bgImage = makePixelsSVG(cellSize, gap, radius, opacity);
    bgSize = `${cg * 3}px ${cg * 2}px`;
  } else {
    bgImage = makeDotsSVG(cellSize, gap, radius, opacity);
    bgSize = `${cg * 3}px ${cg * 2}px`;
  }

  return (
    <div
      className={className}
      style={{
        backgroundImage: bgImage,
        backgroundSize: bgSize,
        backgroundRepeat: "repeat",
        pointerEvents: "none",
        mixBlendMode: "screen",
        ...style,
      }}
    />
  );
}
