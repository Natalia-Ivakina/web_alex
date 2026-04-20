import { useEffect, useRef, useState } from "react";

/**
 * GlowText — текст с bloom/glow эффектом, случайным мерцанием и опциональным grain
 *
 * Отличие от GlitchText:
 *   GlitchText — резкие глитч-удары, смещение слоёв, хроматическая аберрация
 *   GlowText   — мягкое свечение, медленное органическое мерцание, bloom
 *
 * Props:
 *   text        — строка (обязательно)
 *   as          — HTML тег: "h1"|"h2"|"h3"|"p"|"span", default "h2"
 *   color       — цвет текста, default "#fff"
 *   glowColor   — цвет свечения, default "#fff"
 *                 тёплое: "#ffcc88"
 *                 неон синий: "#88ccff"
 *                 зелёный: "#88ffaa"
 *                 янтарный: "#ffaa00"
 *   glowSize    — интенсивность bloom в px, default 40
 *                 10–20  = тонкое свечение
 *                 40–60  = заметный bloom
 *                 80–120 = очень яркий, почти как фонарь
 *   flicker     — включить случайное мерцание, default true
 *   flickerMin  — минимальная яркость при мерцании (0–1), default 0.75
 *                 чем ниже — тем сильнее просадки яркости
 *   flickerSpeed— скорость одного мерцания в мс, default 800
 *                 200–400  = быстрое нервное мерцание
 *                 800–1500 = медленное органическое (default)
 *                 2000+    = очень медленное, почти незаметное
 *   grain       — наложить grain поверх текста, default false
 *   grainSize   — размер зерна в px, default 120
 *   grainOpacity— прозрачность зерна, default 0.08
 *   fontSize    — CSS font-size, default "clamp(1.5rem, 5vw, 4rem)"
 *   fontWeight  — default 700
 *   letterSpacing— default "0.05em"
 *   style       — inline стили для обёртки
 *   className
 *
 * Примеры:
 *   <GlowText text="ALEX KIALEX" glowColor="#88ccff" glowSize={60} />
 *   <GlowText text="VFX REEL" glowColor="#ffaa00" flickerMin={0.6} flickerSpeed={600} />
 *   <GlowText text="2024" grain={true} grainOpacity={0.12} />
 *   <GlowText text="Motion" flicker={false} glowSize={80} glowColor="#88ffaa" />
 */

// SVG шум как data URI — используется для grain overlay
const NOISE_SVG = `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

// CSS для анимации grain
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
  // текущая яркость — меняется случайно для эффекта мерцания
  const [brightness, setBrightness] = useState(1);

  // ref для таймера чтобы не создавать утечку памяти
  const timerRef = useRef(null);

  useEffect(() => {
    if (!flicker) return;

    const pulse = () => {
      // случайное значение между flickerMin и 1.0
      // Math.random() даёт 0–1, масштабируем в нужный диапазон
      const next = flickerMin + Math.random() * (1 - flickerMin);
      setBrightness(next);

      // следующее мерцание через случайный интервал
      // ±50% от flickerSpeed — чтобы ритм не был механическим
      const jitter = flickerSpeed * 0.5;
      const delay  = flickerSpeed + (Math.random() * jitter * 2 - jitter);
      timerRef.current = setTimeout(pulse, delay);
    };

    // первый запуск со случайной задержкой
    timerRef.current = setTimeout(pulse, Math.random() * flickerSpeed);

    return () => clearTimeout(timerRef.current);
  }, [flicker, flickerMin, flickerSpeed]);

  // строим text-shadow из нескольких слоёв для эффекта bloom
  // слои от ближнего (яркий, маленький) к дальнему (размытый, большой)
  // каждый слой умножается на текущую яркость для мерцания
  const g  = glowSize;
  const b  = brightness;

  // парсим glowColor чтобы добавить прозрачность через rgba
  // если передан hex — используем как есть в разных opacity
  const shadow = [
    `0 0 ${g * 0.15}px ${glowColor}`,            // ближний яркий ореол
    `0 0 ${g * 0.4}px  ${glowColor}`,            // средний
    `0 0 ${g * 0.8}px  ${glowColor}`,            // дальний bloom
    `0 0 ${g * 1.5}px  ${glowColor}`,            // очень дальний рассеянный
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
        {/* основной текст со свечением */}
        <Tag
          style={{
            margin:        0,
            fontSize,
            fontWeight,
            letterSpacing,
            color,
            textTransform: "uppercase",
            textShadow:    shadow,
            // opacity меняется при мерцании — плавный переход
            opacity:       b,
            transition:    flicker
              ? `opacity ${flickerSpeed * 0.6}ms ease-in-out`
              : "none",
            display:       "block",
            position:      "relative",
            // zIndex нужен чтобы grain лёг поверх текста
            zIndex:        1,
          }}
        >
          {text}
        </Tag>

        {/* grain overlay поверх текста — опциональный */}
        {grain && (
          <span
            aria-hidden="true" // скринридеры игнорируют декоративный элемент
            style={{
              position:        "absolute",
              inset:           0,
              pointerEvents:   "none",
              zIndex:          2,           // выше текста
              opacity:         grainOpacity * b, // мерцает вместе с текстом
              backgroundImage: NOISE_SVG,
              backgroundSize:  `${grainSize}px ${grainSize}px`,
              animation:       "glow-grain-shift 0.15s steps(1) infinite",
              mixBlendMode:    "overlay",   // overlay на текст — усиливает текстуру
            }}
          />
        )}
      </span>
    </>
  );
}
