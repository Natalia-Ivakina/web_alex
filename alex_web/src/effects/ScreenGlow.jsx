/**
 * ScreenGlow — равномерное свечение всего экрана поверх CRT эффектов
 *
 * Имитирует свечение люминофора старого кинескопа:
 *   - равномерный полупрозрачный цветной слой поверх всех эффектов
 *   - каждый пиксель шума, сканлайна и зерна "светится" одинаково
 *   - опциональная медленная пульсация (нестабильность напряжения)
 *
 * НЕ ЛОМАЕТ ЛАЙАУТ — position:fixed, pointer-events:none
 *
 * Props:
 *   color         — цвет свечения, default "100,200,255" (RGB через запятую)
 *                   голубой CRT:         "100,200,255"
 *                   зелёный phosphor:    "80,255,120"
 *                   тёплый янтарный:     "255,180,60"
 *                   белый:               "255,255,255"
 *   intensity     — базовая интенсивность 0–1, default 0.08
 *                   0.03–0.06  — едва заметно
 *                   0.07–0.12  — стандартное свечение
 *                   0.15–0.25  — яркий экран
 *   pulse         — включить пульсацию, default true
 *   pulseSpeed    — период пульсации в секундах, default 3
 *   pulseDepth    — глубина пульсации 0–1, default 0.3
 *                   0.1 — почти незаметно
 *                   0.3 — мягкая (default)
 *                   0.6 — сильная
 *   zIndex        — default 20
 *
 * Пример стека:
 *   zIndex 1  — TVNoise
 *   zIndex 2  — CRTPhosphor  (mixBlendMode screen)
 *   zIndex 3  — Scanlines
 *   zIndex 4  — Grain
 *   zIndex 20 — ScreenGlow   ← равномерно подсвечивает всё снизу
 *   zIndex 30 — контент
 *
 * Использование:
 *   <ScreenGlow color="100,200,255" intensity={0.08} pulse={true} />
 */

import { useEffect, useRef, useState } from "react";

export default function ScreenGlow({
  color      = "100,200,255",
  blurRadius = 0.6,       // px — радиус гало вокруг каждой ячейки
                        // 1 = едва заметно, 2-3 = реалистично, 5+ = сильный bloom
  brightness = 1.2,     // множитель яркости подложки (>1 усиливает свет ячеек)
                        // 1.0 = без усиления, 1.15 = мягко, 1.3 = заметно
  tint       = 0.09,    // лёгкий цветовой оттенок поверх (0 = только blur/bright)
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

  // blur и brightness пульсируют вместе с bright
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
        // ключевое: размываем пиксели подложки, а не рисуем поверх
        // blur → каждая яркая ячейка разливает свет на соседей
        // brightness → усиливает уже яркие части (ячейки ярче фона)
        backdropFilter: `blur(${currentBlur}px) brightness(${currentBright})`,
        WebkitBackdropFilter: `blur(${currentBlur}px) brightness(${currentBright})`,
        // лёгкий цветовой тинт сверху (опционально, можно tint=0)
        background: `rgba(${color}, ${tint * bright})`,
      }}
    />
  );
}