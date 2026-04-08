/**
 * GlitchText
 * Props:
 *   text        — string to display (required)
 *   as          — HTML tag: "h1" | "h2" | "h3" | "p" | "span", default "h1"
 *   glowColor   — main glow color, default "rgba(180,220,255,0.6)"
 *   glitchLeft  — color of left glitch layer, default "#0ff" (cyan)
 *   glitchRight — color of right glitch layer, default "#f0f" (magenta)
 *   glitchFreq  — how often glitch fires (lower = more often), default 4 (seconds)
 *   fontSize    — CSS font-size value, default "clamp(2.5rem,8vw,6rem)"
 *   className
 *   style
 *
 * Usage:
 *   <GlitchText text="ALEX KIALEX" />
 *   <GlitchText text="Motion Designer" as="h2" fontSize="2rem" glowColor="rgba(255,200,100,0.6)" />
 *
 * No npm installs needed.
 */

const makeCSS = ({ glowColor, glitchLeft, glitchRight, glitchFreq, fontSize }) => `
  .gt-wrap {
    position: relative;
    display: inline-block;
  }

  .gt-text {
    position: relative;
    font-size: ${fontSize};
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #fff;
    text-shadow:
      0 0 8px  rgba(255,255,255,0.9),
      0 0 20px rgba(255,255,255,0.6),
      0 0 50px ${glowColor},
      0 0 100px ${glowColor};
    animation: gt-glow-pulse 3s ease-in-out infinite;
  }

  @keyframes gt-glow-pulse {
    0%, 100% {
      text-shadow:
        0 0 8px  rgba(255,255,255,0.9),
        0 0 20px rgba(255,255,255,0.6),
        0 0 50px ${glowColor},
        0 0 100px ${glowColor};
    }
    50% {
      text-shadow:
        0 0 4px  rgba(255,255,255,1),
        0 0 30px rgba(255,255,255,0.8),
        0 0 80px ${glowColor},
        0 0 160px ${glowColor};
    }
  }

  .gt-text::before,
  .gt-text::after {
    content: attr(data-text);
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    overflow: hidden;
  }

  .gt-text::before {
    color: ${glitchLeft};
    opacity: 0.75;
    clip-path: polygon(0 0, 100% 0, 100% 38%, 0 38%);
    text-shadow: -2px 0 ${glitchRight};
    animation: gt-glitch-top ${glitchFreq}s infinite linear;
  }

  .gt-text::after {
    color: ${glitchRight};
    opacity: 0.75;
    clip-path: polygon(0 62%, 100% 62%, 100% 100%, 0 100%);
    text-shadow: 2px 0 ${glitchLeft};
    animation: gt-glitch-bot ${glitchFreq * 0.875}s infinite linear;
  }

  @keyframes gt-glitch-top {
    0%, 88%, 100% { transform: translate(0); opacity: 0; }
    89%  { transform: translate(-3px, -1px); opacity: 0.8; }
    90%  { transform: translate(3px,  0px); opacity: 0.8; }
    91%  { transform: translate(0);         opacity: 0; }
    93%  { transform: translate(-2px, 1px); opacity: 0.8; }
    94%  { transform: translate(2px, -1px); opacity: 0.8; }
    95%  { transform: translate(0);         opacity: 0; }
  }

  @keyframes gt-glitch-bot {
    0%, 83%, 100% { transform: translate(0); opacity: 0; }
    84%  { transform: translate(4px,  1px); opacity: 0.7; }
    85%  { transform: translate(-4px, 0);   opacity: 0.7; }
    86%  { transform: translate(0);         opacity: 0; }
    90%  { transform: translate(3px, -1px); opacity: 0.7; }
    91%  { transform: translate(-3px, 1px); opacity: 0.7; }
    92%  { transform: translate(0);         opacity: 0; }
  }
`;

export default function GlitchText({
  text        = "YOUR TEXT",
  as: Tag     = "h1",
  glowColor   = "rgba(180,220,255,0.6)",
  glitchLeft  = "#0ff",
  glitchRight = "#f0f",
  glitchFreq  = 4,
  fontSize    = "clamp(2.5rem, 8vw, 6rem)",
  className   = "",
  style       = {},
}) {
  const css = makeCSS({ glowColor, glitchLeft, glitchRight, glitchFreq, fontSize });

  return (
    <>
      <style>{css}</style>
      <div className="gt-wrap">
        <Tag
          className={`gt-text ${className}`}
          data-text={text}
          style={style}
        >
          {text}
        </Tag>
      </div>
    </>
  );
}
