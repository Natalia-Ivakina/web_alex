import { useState, useRef, useEffect } from "react";

/**
 * CRTPowerWrapper — wrapper for the entire CRT stack with a power button and shutdown animation
 *
 * What it does:
 *   - wraps your content and all CRT effects
 *   - adds a power button in the corner (pure CSS, no images)
 *   - on power off plays a vintage CRT monitor animation:
 *       1. flash across the screen
 *       2. vertical collapse into a horizontal line
 *       3. line fades and shrinks into a dot
 *       4. dot fades out with phosphor afterglow
 *   - on power on: reverse effect — dot → line → expands
 *
 * Props:
 *   children      — site content + all CRT components (TVNoise, Scanlines, etc.)
 *   defaultOn     — whether the screen is on by default, default true
 *   screenGlow    — add screen glow (like a powered CRT), default true
 *   glowColor     — screen glow color, default "rgba(100,200,255,0.06)"
 *   buttonPosition— "bottom-right" | "bottom-left" | "top-right" | "top-left", default "bottom-right"
 *   onToggle      — callback(isOn: boolean) on toggle
 *
 * Example:
 *   <CRTPowerWrapper screenGlow={true} glowColor="rgba(100,200,255,0.06)">
 *     <TVNoise style={{ position:'fixed', inset:0, width:'100%', height:'100%' }} />
 *     <Scanlines style={{ position:'fixed', inset:0, width:'100%', height:'100%' }} />
 *     <CRTPhosphor style={{ position:'fixed', inset:0, width:'100%', height:'100%' }} />
 *     <Grain style={{ position:'fixed', inset:0, width:'100%', height:'100%' }} />
 *     <div style={{ position:'relative', zIndex:10 }}>
 *       your content
 *     </div>
 *   </CRTPowerWrapper>
 */

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
  /* screen wrapper — position:relative needed for absolute button */
  .crt-power-root {
    position: relative;
    width: 100%;
    min-height: 100vh;
  }

  /* inner layer — this one is animated on power off */
  .crt-power-screen {
    width: 100%;
    min-height: 100vh;
    transform-origin: center center;
    position: relative;
    overflow: hidden;
  }

  /* screen glow — inset box-shadow simulates CRT phosphor light */
  .crt-power-screen.glow-on {
    box-shadow:
      inset 0 0 60px  rgba(100,200,255,0.06),   
      inset 0 0 150px rgba(0,0,0,0.35),           
      inset 0 0 4px   rgba(100,200,255,0.15);     
  }

  * ── POWER OFF ANIMATION ── */

  /* phase 1: white flash across the screen */
  @keyframes crt-flash {
    0%   { opacity: 1; filter: brightness(1);}
    15%  { opacity: 1; filter: brightness(3);}   
    30%  { opacity: 1; filter: brightness(1);}
    100% { opacity: 1; filter: brightness(1);}
  }

  /* phase 2: vertical collapse into a horizontal line */
  /* scaleY(1) → scaleY(1.08) → scaleY(0.004) */
  @keyframes crt-collapse-v {
    0%   { transform: scaleY(1); }
    15%  { transform: scaleY(1.08); }  
    60%  { transform: scaleY(0.004); } 
    100% { transform: scaleY(0.004); }
  }

  /* phase 3: line collapses into a dot horizontally */
  @keyframes crt-collapse-h {
    0%   { transform: scaleY(0.004) scaleX(1); }
    60%  { transform: scaleY(0.004) scaleX(0.08); } 
    100% { transform: scaleY(0.004) scaleX(0); }    
  }

   /* phosphor afterglow — white line that lingers after collapse */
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
    40%  { opacity: 0.8; transform: translateY(-50%) scaleX(1); }   
    70%  { opacity: 0.4; transform: translateY(-50%) scaleX(0.15); } 
    90%  { opacity: 0.2; transform: translateY(-50%) scaleX(0.02); } 
    100% { opacity: 0;   transform: translateY(-50%) scaleX(0); }
  }

  /* ── POWER ON ANIMATION ── */
  @keyframes crt-poweron {
    0%   { transform: scaleY(0.004) scaleX(0); opacity: 0.5; filter: brightness(3); }
    20%  { transform: scaleY(0.004) scaleX(1); opacity: 1;   filter: brightness(2); }
    50%  { transform: scaleY(1.04)  scaleX(1); filter: brightness(1.5); }
    70%  { transform: scaleY(0.98)  scaleX(1); filter: brightness(1); }
    85%  { transform: scaleY(1.01)  scaleX(1); }
    100% { transform: scaleY(1)     scaleX(1); filter: brightness(1); }
  }

  /* ── POWER BUTTON ── */
  .crt-power-btn-wrap {
    position: fixed;  
    z-index: 99999;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    user-select: none;
  }

  /* positions */
  .crt-power-btn-wrap.bottom-right { bottom: 24px; right: 24px; }
  .crt-power-btn-wrap.bottom-left  { bottom: 24px; left: 24px; }
  .crt-power-btn-wrap.top-right    { top: 24px; right: 24px; }
  .crt-power-btn-wrap.top-left     { top: 24px; left: 24px; }

  /* button body — recessed round plastic */
  .crt-power-btn {
    width: 42px;
    height: 42px;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 35%, #3a3a3a, #111);
    border: 2px solid #222;
    box-shadow:
      0 3px 6px rgba(0,0,0,0.8),       
      inset 0 1px 2px rgba(255,255,255,0.08), 
      inset 0 -1px 2px rgba(0,0,0,0.5);      
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.08s ease, box-shadow 0.08s ease;
    position: relative;
  }

  /* press effect */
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

  /* arc of the power symbol */
  .crt-power-icon::before {
    content: '';
    position: absolute;
    // top: 2px;
    // left: 2px;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    border: 2px solid currentColor;
    // clip-path: polygon(0 0, 100% 0, 100% 75%, 50% 100%, 0 75%);
  }

   /* vertical line of the power symbol */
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

   /* LED indicator — small dot below the button */
  .crt-power-led {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    margin: 8px auto 0;
    transition: background 0.3s, box-shadow 0.3s;
  }

  /* LED on — green/amber */
  .crt-power-led.on {
    background: #88ffaa;
    box-shadow: 0 0 6px 2px rgba(100,255,150,0.8);
    animation: led-breathe 2.5s ease-in-out infinite;
  }

  /* LED off — dark */
  .crt-power-led.off {
    background: #FF0000;
    box-shadow: 0 0 6px 2px rgba(255, 0, 0, 0.8);
  }

  /* subtle LED breathing when on */
  @keyframes led-breathe {
    0%, 100% { opacity: 1; }
    50%       { opacity: 0.6; }
  }
  
  @media all and (max-width: 1200px) {
    .crt-power-btn-wrap {
    display: none !important;
  }
`;

// ─── power-off animation phases ───────────────────────────────────────────────
// each phase — { duration ms, styles for screen, showAfterglow }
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

// ────────────────────────────────────────────────────────────────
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
    // glow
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


  useEffect(() => {
    return () => clearTimeout(phaseRef.current);
  }, []);

  // glow
  const glowStyle = screenGlow
    ? {
        boxShadow: glowActive
          ? `inset 0 0 0px transparent`
          : `inset 0 0 0px transparent`,
        transition: "box-shadow 0.2s ease-out",
      }
    : {};

  return (
    <>
      <style>{CSS}</style>

      <div className="crt-power-root">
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

        {showAfterglow && (
          <div
            className="crt-afterglow"
            style={{ animation: "crt-afterglow-anim 700ms ease-out forwards" }}
            onAnimationEnd={() => setShowAfterglow(false)}
          />
        )}

        <div
          className={`crt-power-btn-wrap ${buttonPosition}`}
          onClick={handleToggle}
          title={isOn ? "Off" : "On"}
          role="button"
          aria-pressed={isOn}
        >
          <div className="crt-power-btn">
            <div
              className="crt-power-icon"
              style={{ color: isOn ? "#88ffaa" : "#555" }}
            />
          </div>
          <div className={`crt-power-led ${isOn ? "on" : "off"}`} />
        </div>
      </div>
    </>
  );
}
