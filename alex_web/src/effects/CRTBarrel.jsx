import { useEffect } from "react";

// const FILTER_ID = "__crt-barrel-filter__";
// const SVG_ID = "__crt-barrel-svg__";
// const MAP_SIZE = 512; // выше разрешение карты = плавнее искажение
//
// function buildDisplacementMap(strength) {
//   const canvas = document.createElement("canvas");
//   canvas.width = canvas.height = MAP_SIZE;
//   const ctx = canvas.getContext("2d");
//   const img = ctx.createImageData(MAP_SIZE, MAP_SIZE);
//   const d = img.data;
//   const half = MAP_SIZE / 2;
//
//   for (let y = 0; y < MAP_SIZE; y++) {
//     for (let x = 0; x < MAP_SIZE; x++) {
//       // нормализованные координаты -1..1
//       const nx = (x - half) / half;
//       const ny = (y - half) / half;
//
//       // barrel/fisheye: смещение пропорционально r² от центра
//       const r2 = nx * nx + ny * ny;
//       const factor = strength * r2;
//
//       // КЛЮЧЕВОЕ: знак МИНУС — сэмплируем к центру
//       // feDisplacementMap: output(x,y) = source(x + scale*(R/255 - 0.5))
//       // R < 128 у правого края → отрицательный offset → сэмплируем левее (к центру)
//       // → контент центра растягивается на весь экран = fisheye/barrel ✓
//       //
//       // Если поменять на ПЛЮС — получится pincushion (края растянуты, центр сжат)
//       const rv = Math.round(128 - nx * factor * 127);
//       const gv = Math.round(128 - ny * factor * 127);
//
//       const i = (y * MAP_SIZE + x) * 4;
//       d[i] = Math.max(0, Math.min(255, rv));
//       d[i + 1] = Math.max(0, Math.min(255, gv));
//       d[i + 2] = 128;
//       d[i + 3] = 255;
//     }
//   }
//
//   ctx.putImageData(img, 0, 0);
//   return canvas.toDataURL();
// }
//
// /**
//  * CRTBarrel — выпуклый кинескоп / fisheye эффект
//  *
//  * Props:
//  *   strength  — интенсивность деформации
//  *               0.05–0.10 — лёгкий изгиб кинескопа
//  *               0.12–0.20 — заметный fisheye (default 0.13)
//  *               0.25–0.40 — сильный широкоугольник
//  *   vignette  — затемнение краёв, 0–1 (default 0.5)
//  *   glare     — блик стекла, 0–1 (default 0.06)
//  *   zIndex    — default 25
//  */

// export default function CRTBarrel({
//   strength = 0.13,
//   vignette = 0.5,
//   glare    = 0.06,
//   zIndex   = 25,
// }) {
//   useEffect(() => {
//     const screenDiag = Math.sqrt(
//       window.innerWidth  ** 2 +
//       window.innerHeight ** 2
//     );
//     // scale в пикселях: определяет максимальное смещение у краёв
//     const scale  = screenDiag * strength * 0.5;
//     const mapSrc = buildDisplacementMap(strength);

//     const svgEl = document.createElementNS("http://www.w3.org/2000/svg", "svg");
//     svgEl.id = SVG_ID;
//     svgEl.setAttribute("aria-hidden", "true");
//     svgEl.style.cssText =
//       "position:fixed;width:0;height:0;top:0;left:0;overflow:hidden;pointer-events:none;opacity:0;";

//     svgEl.innerHTML = `
//       <defs>
//         <filter id="${FILTER_ID}"
//                 x="-5%" y="-5%" width="110%" height="110%"
//                 color-interpolation-filters="sRGB">
//           <feImage
//             result="displacementMap"
//             href="${mapSrc}"
//             preserveAspectRatio="none"
//             x="0%" y="0%" width="100%" height="100%"
//           />
//           <feDisplacementMap
//             in="SourceGraphic"
//             in2="displacementMap"
//             scale="${scale}"
//             xChannelSelector="R"
//             yChannelSelector="G"
//           />
//         </filter>
//       </defs>
//     `;

//     document.body.appendChild(svgEl);

//     const html       = document.documentElement;
//     const prevFilter = html.style.filter || "";
//     html.style.filter = prevFilter
//       ? `${prevFilter} url(#${FILTER_ID})`
//       : `url(#${FILTER_ID})`;

//     return () => {
//       html.style.filter = prevFilter;
//       document.getElementById(SVG_ID)?.remove();
//     };
//   }, [strength]);

//   return (
//     <div
//       aria-hidden="true"
//       style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex }}
//     >
//       {vignette > 0 && (
//         <div
//           style={{
//             position:   "absolute",
//             inset:      0,
//             background: [
//               `radial-gradient(ellipse 100% 100% at 50% 50%,
//                 transparent 42%,
//                 rgba(0,0,0,${vignette * 0.95}) 100%)`,
//               `radial-gradient(ellipse 125% 105% at 50% 50%,
//                 transparent 52%,
//                 rgba(0,0,0,${vignette * 0.4}) 100%)`,
//             ].join(", "),
//           }}
//         />
//       )}
//       {glare > 0 && (
//         <div
//           style={{
//             position:     "absolute",
//             inset:        0,
//             background:   `radial-gradient(
//               ellipse 50% 20% at 42% 6%,
//               rgba(255,255,255,${glare})        0%,
//               rgba(255,255,255,${glare * 0.2})  50%,
//               transparent                       100%
//             )`,
//             mixBlendMode: "screen",
//           }}
//         />
//       )}
//     </div>
//   );
// }

export default function CRTBarrelFake({ strength = 0.09 }) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        zIndex: 10,
        transform: `perspective(1200px) scale(${1 + strength})`,
        transformOrigin: "center",
      }}
    >
      {/* затемнение краёв */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `
            radial-gradient(ellipse at center,
              transparent 40%,
              rgba(0,0,0,0.9) 150%)
          `,
        }}
      />

      {/* лёгкий "glass shading" */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `
            radial-gradient(
              ellipse 60% 20% at 50% 0%,
              rgba(255,255,255,0.06),
              transparent 70%
            )
          `,
          mixBlendMode: "screen",
        }}
      />
    </div>
  );
}
