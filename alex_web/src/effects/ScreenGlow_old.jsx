/**
 * ScreenGlow — свечение экрана поверх CRT эффектов
 *
 * Имитирует свечение включённого кинескопа:
 *   - радиальное свечение от центра (люминофор светится изнутри)
 *   - виньетка по краям (выпуклое стекло поглощает свет по краям)
 *   - опциональная медленная пульсация (нестабильность напряжения)
 *
 * НЕ ЛОМАЕТ ЛАЙАУТ — position:fixed, pointer-events:none, zIndex выше CRT эффектов
 * но ниже контента (по умолчанию zIndex=20, ставь контент на zIndex 30+)
 *
 * Props:
 *   color         — цвет свечения, default "rgba(100,200,255,1)"
 *                   голубой CRT:  "rgba(100,200,255,1)"
 *                   зелёный phosphor: "rgba(80,255,120,1)"
 *                   тёплый янтарный: "rgba(255,180,60,1)"
 *                   белый: "rgba(255,255,255,1)"
 *   intensity     — интенсивность свечения 0–1, default 0.12
 *                   0.04–0.08  — едва заметно, атмосфера
 *                   0.10–0.15  — заметное свечение (default)
 *                   0.20–0.35  — яркий экран
 *   spread        — насколько далеко от центра распространяется свет 0–1, default 0.6
 *                   0.3 = свет только в центре
 *                   0.6 = до середины экрана
 *                   0.9 = почти до краёв
 *   vignette      — затемнение краёв (выпуклое стекло), default 0.5
 *                   0   = нет виньетки
 *                   0.5 = стандартная
 *                   0.8 = сильная, как у очень выпуклого экрана
 *   pulse         — включить пульсацию, default true
 *   pulseSpeed    — скорость пульсации в секундах, default 3
 *                   1   — быстрая нервная
 *                   3   — медленное дыхание (default)
 *                   8   — едва заметная
 *   pulseDepth    — глубина пульсации 0–1, default 0.3
 *                   0.1 — почти незаметно
 *                   0.3 — мягкая (default)
 *                   0.6 — сильная
 *   zIndex        — default 20 (выше CRT эффектов, ниже контента)
 *
 * Пример стека с правильными zIndex:
 *   zIndex 1  — TVNoise
 *   zIndex 2  — CRTPhosphor  (mixBlendMode screen)
 *   zIndex 3  — Scanlines
 *   zIndex 4  — Grain
 *   zIndex 20 — ScreenGlow   ← поверх всех эффектов
 *   zIndex 30 — твой контент
 *
 * Использование:
 *   <ScreenGlow color="rgba(100,200,255,1)" intensity={0.12} pulse={true} />
 *
 * Или внутри CRTPowerWrapper — просто добавь последним перед контентом:
 *   <CRTPowerWrapper>
 *     <TVNoise    style={{ position:'fixed', inset:0, width:'100%', height:'100%' }} />
 *     <Scanlines  style={{ position:'fixed', inset:0, width:'100%', height:'100%' }} />
 *     <CRTPhosphor style={{ position:'fixed', inset:0, width:'100%', height:'100%', mixBlendMode:'screen' }} />
 *     <Grain      style={{ position:'fixed', inset:0, width:'100%', height:'100%' }} />
 *     <ScreenGlow />   ← последним из эффектов
 *     <div style={{ position:'relative', zIndex:30 }}>контент</div>
 *   </CRTPowerWrapper>
 */

import { useEffect, useRef, useState } from "react";

export default function ScreenGlow({
  color      = "rgba(100,200,255,1)",
  intensity  = 0.8,
  spread     = 0.6,
  vignette   = 0.5,
  pulse      = true,
  pulseSpeed = 3,
  pulseDepth = 0.3,
  zIndex     = 20,
}) {
  // текущая яркость пульсации (0–1 внутри, применяется как множитель intensity)
  const [bright, setBright] = useState(1);
  const rafRef  = useRef(null);
  const t0Ref   = useRef(null);

  useEffect(() => {
    if (!pulse) { setBright(1); return; }

    // синусоидальная пульсация через requestAnimationFrame
    // более органична чем CSS animation — можно добавить случайный шум
    const period = pulseSpeed * 1000; // мс

    const tick = (now) => {
      if (!t0Ref.current) t0Ref.current = now;
      const elapsed = now - t0Ref.current;

      // основная синусоида (медленная пульсация)
      const base = Math.sin((elapsed / period) * Math.PI * 2);

      // небольшой шум — добавляет органику, убирает механичность
      const noise = Math.sin((elapsed / (period * 0.37)) * Math.PI * 2) * 0.15
                  + Math.sin((elapsed / (period * 0.13)) * Math.PI * 2) * 0.05;

      // итоговая яркость: 1.0 на пике, (1 - pulseDepth) в низшей точке
      const raw = (base + noise) * 0.5 + 0.5; // нормализуем в 0–1
      const b   = 1 - pulseDepth + raw * pulseDepth;

      setBright(b);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [pulse, pulseSpeed, pulseDepth]);

  // текущая интенсивность с учётом пульсации
  const i = intensity * bright;

  // парсим цвет чтобы вытащить RGB для использования в gradient
  // ожидаем формат "rgba(R,G,B,1)" или "rgba(R,G,B,A)"
  let r = 100, g = 200, b = 255;
  const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (match) { r = +match[1]; g = +match[2]; b = +match[3]; }

  // центральное свечение — радиальный градиент от центра к краям
  // spread контролирует как далеко распространяется свет
  // используем два слоя для более объёмного эффекта
  const glowLayer1 = `radial-gradient(ellipse ${spread*100}% ${spread*60}% at 50% 50%,
    rgba(${r},${g},${b},${i * 0.8}) 0%,
    rgba(${r},${g},${b},${i * 0.4}) 40%,
    transparent 100%
  )`;

  // второй слой — более широкий и слабый, создаёт глубину
  const glowLayer2 = `radial-gradient(ellipse ${spread*140}% ${spread*80}% at 50% 45%,
    rgba(${r},${g},${b},${i * 0.3}) 0%,
    transparent 70%
  )`;

  // виньетка — затемнение краёв через inset радиальный градиент
  // имитирует выпуклое стекло кинескопа которое поглощает свет по краям
  const vignetteLayer = `radial-gradient(ellipse 100% 100% at 50% 50%,
    transparent ${(1 - vignette) * 60}%,
    rgba(0,0,0,${vignette * 0.7}) 100%
  )`;

  return (
    <div
      aria-hidden="true"  // декоративный элемент — скринридеры игнорируют
      style={{
        position:      "fixed",   // fixed — не участвует в лайауте вообще
        inset:         0,         // растягивается на весь viewport
        pointerEvents: "none",    // клики проходят насквозь к контенту
        zIndex,                   // выше CRT эффектов, ниже контента

        // несколько фоновых слоёв через запятую — рисуются сверху вниз
        background: [
          vignetteLayer,   // виньетка сверху
          glowLayer1,      // основное свечение
          glowLayer2,      // широкое рассеянное свечение
        ].join(", "),

        // mix-blend-mode screen — свечение добавляется к тому что под ним
        // не перекрывает эффекты а усиливает их свет
        mixBlendMode: "screen",
      }}
    />
  );
}
