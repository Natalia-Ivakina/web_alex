import { useState, useRef, useEffect } from "react";

/**
 * CRTPowerWrapper — обёртка для всего CRT стека с кнопкой питания и анимацией выключения
 *
 * Что делает:
 *   - оборачивает твой контент и все CRT эффекты
 *   - добавляет кнопку питания в углу (чистый CSS, без картинок)
 *   - при выключении воспроизводит анимацию старого кинескопа:
 *       1. вспышка по экрану
 *       2. схлопывание по вертикали в горизонтальную полосу
 *       3. полоса тускнеет и сжимается в точку
 *       4. точка гаснет с послесвечением фосфора
 *   - при включении обратный эффект: точка → полоса → разворачивается
 *
 * Props:
 *   children      — контент сайта + все CRT компоненты (TVNoise, Scanlines и т.д.)
 *   defaultOn     — включён ли экран по умолчанию, default true
 *   screenGlow    — добавить свечение экрана (как у включённого кинескопа), default true
 *   glowColor     — цвет свечения экрана, default "rgba(100,200,255,0.06)"
 *   buttonPosition— "bottom-right" | "bottom-left" | "top-right" | "top-left", default "bottom-right"
 *   onToggle      — callback(isOn: boolean) при переключении
 *
 * Пример:
 *   <CRTPowerWrapper screenGlow={true} glowColor="rgba(100,200,255,0.06)">
 *     <TVNoise style={{ position:'fixed', inset:0, width:'100%', height:'100%' }} />
 *     <Scanlines style={{ position:'fixed', inset:0, width:'100%', height:'100%' }} />
 *     <CRTPhosphor style={{ position:'fixed', inset:0, width:'100%', height:'100%' }} />
 *     <Grain style={{ position:'fixed', inset:0, width:'100%', height:'100%' }} />
 *     <div style={{ position:'relative', zIndex:10 }}>
 *       твой контент
 *     </div>
 *   </CRTPowerWrapper>
 */

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
  /* обёртка экрана — position:relative нужен для абсолютной кнопки */
  .crt-power-root {
    position: relative;
    width: 100%;
    min-height: 100vh;
  }

  /* внутренний слой — именно он анимируется при выключении */
  .crt-power-screen {
    width: 100%;
    min-height: 100vh;
    transform-origin: center center;
    position: relative;
    overflow: hidden;
  }

  /* свечение экрана — box-shadow inset имитирует свет от кинескопа */
  .crt-power-screen.glow-on {
    box-shadow:
      inset 0 0 60px  rgba(100,200,255,0.06),   /* ближний голубой оттенок */
      inset 0 0 150px rgba(0,0,0,0.35),           /* затемнение краёв как у выпуклого экрана */
      inset 0 0 4px   rgba(100,200,255,0.15);     /* тонкая светящаяся рамка */
  }

  /* ── АНИМАЦИЯ ВЫКЛЮЧЕНИЯ ── */

  /* фаза 1: вспышка белого по всему экрану */
  @keyframes crt-flash {
    0%   { opacity: 1; filter: brightness(1);}
    15%  { opacity: 1; filter: brightness(3);}   /* резкая вспышка */
    30%  { opacity: 1; filter: brightness(1);}
    100% { opacity: 1; filter: brightness(1);}
  }

  /* фаза 2: схлопывание по вертикали в горизонтальную полосу */
  /* scaleY(1) → scaleY(1.08) → scaleY(0.004) */
  @keyframes crt-collapse-v {
    0%   { transform: scaleY(1); }
    15%  { transform: scaleY(1.08); }  /* небольшое "раздутие" перед схлопыванием */
    60%  { transform: scaleY(0.004); } /* горизонтальная полоса */
    100% { transform: scaleY(0.004); }
  }

  /* фаза 3: полоса сжимается в точку по горизонтали */
  @keyframes crt-collapse-h {
    0%   { transform: scaleY(0.004) scaleX(1); }
    60%  { transform: scaleY(0.004) scaleX(0.08); } /* маленькая точка */
    100% { transform: scaleY(0.004) scaleX(0); }    /* исчезла */
  }

  /* послесвечение — белая полоса которая остаётся после схлопывания */
  .crt-afterglow {
    position: absolute;
    left: 0;
    right: 0;
    top: 50%;
    transform: translateY(-50%);
    height: 3px;
    background: #fff;
    pointer-events: none;
    z-index: -1; //line layer
    opacity: 0;
    box-shadow: 0 0 8px 3px rgba(255,255,255,0.9);
  }

  @keyframes crt-afterglow-anim {
    0%   { opacity: 0.9; transform: translateY(-50%) scaleX(1); }
    40%  { opacity: 0.8; transform: translateY(-50%) scaleX(1); }   /* держится */
    70%  { opacity: 0.4; transform: translateY(-50%) scaleX(0.15); } /* сужается */
    90%  { opacity: 0.2; transform: translateY(-50%) scaleX(0.02); } /* точка */
    100% { opacity: 0;   transform: translateY(-50%) scaleX(0); }
  }

  /* ── АНИМАЦИЯ ВКЛЮЧЕНИЯ ── */
  @keyframes crt-poweron {
    0%   { transform: scaleY(0.004) scaleX(0); opacity: 0.5; filter: brightness(3); }
    20%  { transform: scaleY(0.004) scaleX(1); opacity: 1;   filter: brightness(2); }
    50%  { transform: scaleY(1.04)  scaleX(1); filter: brightness(1.5); }
    70%  { transform: scaleY(0.98)  scaleX(1); filter: brightness(1); }
    85%  { transform: scaleY(1.01)  scaleX(1); }
    100% { transform: scaleY(1)     scaleX(1); filter: brightness(1); }
  }

  /* ── КНОПКА ПИТАНИЯ ── */
  .crt-power-btn-wrap {
    position: fixed;     /* фиксирована в углу экрана всегда */
    z-index: 99999;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    user-select: none;
  }

  /* позиции */
  .crt-power-btn-wrap.bottom-right { bottom: 24px; right: 24px; }
  .crt-power-btn-wrap.bottom-left  { bottom: 24px; left: 24px; }
  .crt-power-btn-wrap.top-right    { top: 24px; right: 24px; }
  .crt-power-btn-wrap.top-left     { top: 24px; left: 24px; }

  /* корпус кнопки — вдавленный круглый пластик */
  .crt-power-btn {
    width: 42px;
    height: 42px;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 35%, #3a3a3a, #111);
    border: 2px solid #222;
    box-shadow:
      0 3px 6px rgba(0,0,0,0.8),       /* тень снизу — объём */
      inset 0 1px 2px rgba(255,255,255,0.08), /* блик сверху */
      inset 0 -1px 2px rgba(0,0,0,0.5);      /* тень снизу внутри */
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.08s ease, box-shadow 0.08s ease;
    position: relative;
  }

  /* вдавливание при нажатии */
  .crt-power-btn-wrap:active .crt-power-btn {
    transform: scale(0.93);
    box-shadow:
      0 1px 3px rgba(0,0,0,0.8),
      inset 0 2px 4px rgba(0,0,0,0.6);
  }

  /* power-icon */
  .crt-power-icon {
    width: 16px;
    height: 16px;
    position: relative;
  }

  /* дуга символа питания */
  .crt-power-icon::before {
    content: '';
    position: absolute;
    // top: 2px;
    // left: 2px;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    border: 2px solid currentColor;
    // /* срезаем нижнюю часть чтобы получить дугу */
    // clip-path: polygon(0 0, 100% 0, 100% 75%, 50% 100%, 0 75%);
  }

  /* вертикальная линия символа питания */
  .crt-power-icon::after {
    content: '';
    position: absolute;
    top: 0;
    left: 50%;
    transform: translateX(-50%);
    width: 2px;
    height: 8px;
    background: currentColor;
    border-radius: 1px;
  }

  /* LED индикатор — маленькая точка под кнопкой */
  .crt-power-led {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    margin: 8px auto 0;
    transition: background 0.3s, box-shadow 0.3s;
  }

  /* LED включён — зелёный/янтарный */
  .crt-power-led.on {
    background: #88ffaa;
    box-shadow: 0 0 6px 2px rgba(100,255,150,0.8);
    animation: led-breathe 2.5s ease-in-out infinite;
  }

  /* LED выключен — тёмный */
  .crt-power-led.off {
    background: #FF0000;
    box-shadow: 0 0 6px 2px rgba(255, 0, 0, 0.8);
  }

  /* лёгкое "дыхание" LED когда включено */
  @keyframes led-breathe {
    0%, 100% { opacity: 1; }
    50%       { opacity: 0.6; }
  }
`;

// ─── фазы анимации выключения ─────────────────────────────────────────────────
// каждая фаза — { duration мс, стили для screen, showAfterglow }
const PHASES_OFF = [
  { duration: 80, style: { animation: "crt-flash 80ms linear forwards" } },
  {
    duration: 300,
    style: {
      animation: "crt-collapse-v 300ms cubic-bezier(0.4,0,1,1) forwards",
    },
  },
  {
    duration: 300,
    style: { animation: "crt-collapse-h 300ms ease-in forwards" },
    showAfterglow: true,
  },
];

const PHASE_ON = {
  duration: 500,
  style: { animation: "crt-poweron 500ms cubic-bezier(0.2,0,0.3,1) forwards" },
};

// ─── компонент ────────────────────────────────────────────────────────────────
export default function CRTPowerWrapper({
  children,
  defaultOn = true,
  screenGlow = true,
  glowColor = "rgba(100,200,255,0.06)",
  buttonPosition = "bottom-right",
  onToggle,
}) {
  const [isOn, setIsOn] = useState(defaultOn);
  const [animStyle, setAnimStyle] = useState({});
  const [showAfterglow, setShowAfterglow] = useState(false);
  const [visible, setVisible] = useState(defaultOn);
  const [glowActive, setGlowActive] = useState(defaultOn);
  const phaseRef = useRef(null);


  const runPowerOff = () => {
    // гасим glow сразу — transition на box-shadow даёт плавное угасание
    setGlowActive(false);

    let delay = 0;
    PHASES_OFF.forEach((phase) => {
      phaseRef.current = setTimeout(() => {
        setAnimStyle(phase.style);
        if (phase.showAfterglow) setShowAfterglow(true);
      }, delay);
      delay += phase.duration;
    });
    phaseRef.current = setTimeout(() => {
      setVisible(false);
      setAnimStyle({});
      setShowAfterglow(false);
    }, delay + 400);
  };

  const runPowerOn = () => {
    setVisible(true);
    // glow появляется после того как экран развернулся
    setTimeout(() => setGlowActive(true), PHASE_ON.duration * 0.7);
    setTimeout(() => {
      setAnimStyle(PHASE_ON.style);
      setTimeout(() => setAnimStyle({}), PHASE_ON.duration);
    }, 30);
  };

  const handleToggle = () => {
    const next = !isOn;
    setIsOn(next);
    onToggle?.(next);
    if (next) runPowerOn();
    else runPowerOff();
  };

  // очистка таймеров при размонтировании
  useEffect(() => {
    return () => clearTimeout(phaseRef.current);
  }, []);

  // glow управляется glowActive — плавно появляется/гасится через transition
  const glowStyle = screenGlow
    ? {
        boxShadow: glowActive
          // ? `inset 0 0 60px ${glowColor}, inset 0 0 150px rgba(0,0,0,0.35), inset 0 0 4px rgba(100,200,255,0.15)`
          ? `inset 0 0 0px transparent`
          : `inset 0 0 0px transparent`,
        transition: "box-shadow 0.2s ease-out", // плавное угасание при выключении
      }
    : {};

  return (
    <>
      <style>{CSS}</style>

      <div className="crt-power-root">
        {/* экран — анимируется при включении/выключении */}
        <div
          className="crt-power-screen"
          style={{
            ...glowStyle,
            ...animStyle,
            visibility: visible ? "visible" : "hidden",
          }}
        >
          {children}
        </div>

        {/* послесвечение — белая полоса которая остаётся после схлопывания */}
        {showAfterglow && (
          <div
            className="crt-afterglow"
            style={{ animation: "crt-afterglow-anim 700ms ease-out forwards" }}
            onAnimationEnd={() => setShowAfterglow(false)}
          />
        )}

        {/* кнопка питания */}
        <div
          className={`crt-power-btn-wrap ${buttonPosition}`}
          onClick={handleToggle}
          title={isOn ? "Выключить" : "Включить"}
          role="button"
          aria-pressed={isOn}
        >
          <div className="crt-power-btn">
            {/* символ питания — чистый CSS */}
            <div
              className="crt-power-icon"
              style={{ color: isOn ? "#88ffaa" : "#555" }}
            />
          </div>
          {/* LED индикатор */}
          <div className={`crt-power-led ${isOn ? "on" : "off"}`} />
        </div>
      </div>
    </>
  );
}
