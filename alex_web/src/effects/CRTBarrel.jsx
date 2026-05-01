import { useEffect, useRef } from "react";

function StaticNoise({ opacity = 0.04, animated = false, grainSize = 1 }) {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        let rafId;

        const draw = () => {
            const w = canvas.width;
            const h = canvas.height;

            if (grainSize <= 1) {
                const imageData = ctx.createImageData(w, h);
                const buf = new Uint32Array(imageData.data.buffer);
                for (let i = 0; i < buf.length; i++) {
                    const v = (Math.random() * 255) | 0;
                    buf[i] = (255 << 24) | (v << 16) | (v << 8) | v;
                }
                ctx.putImageData(imageData, 0, 0);
            } else {
                ctx.clearRect(0, 0, w, h);
                for (let y = 0; y < h; y += grainSize) {
                    for (let x = 0; x < w; x += grainSize) {
                        const v = (Math.random() * 255) | 0;
                        ctx.fillStyle = `rgb(${v},${v},${v})`;
                        ctx.fillRect(x, y, grainSize, grainSize);
                    }
                }
            }

            if (animated) rafId = requestAnimationFrame(draw);
        };

        const resize = () => {
            canvas.width  = window.innerWidth;
            canvas.height = window.innerHeight;
            draw();
        };

        resize();
        window.addEventListener("resize", resize);
        return () => {
            window.removeEventListener("resize", resize);
            cancelAnimationFrame(rafId);
        };
    }, [animated, grainSize]);

    return (
        <canvas
            ref={canvasRef}
            style={{
                position: "absolute",
                inset: 0,
                opacity,
                mixBlendMode: "screen",
                pointerEvents: "none",
            }}
        />
    );
}

export default function CRTBarrelFake({
                                          strength = 0.09,
                                          noiseStrength = 0.02,
                                          vignetteStrength = 0.8,
                                          staticOpacity = 0.09,
                                          animatedNoise = false,
                                          grainSize = 1.3,
                                      }) {
    return (
        <div style={{
            position: "fixed", inset: 0,
            pointerEvents: "none", zIndex: 10,
            boxShadow: `
                inset 0 0 60px rgba(100,200,255,0.06),
                inset 0 0 150px rgba(0,0,0,0.35),
                inset 0 0 4px rgba(100,200,255,0.15)
            `,
        }}>
            <svg width="0" height="0" style={{ position: "absolute" }}>
                <defs>
                    <filter id="crt-dither" x="0%" y="0%" width="100%" height="100%"
                            colorInterpolationFilters="sRGB">
                        <feTurbulence type="fractalNoise" baseFrequency="0.65"
                                      numOctaves="3" stitchTiles="stitch" result="noise" />
                        <feColorMatrix type="saturate" values="0" in="noise" result="grayNoise" />
                        <feBlend in="SourceGraphic" in2="grayNoise" mode="screen" result="blended" />
                        <feComposite in="blended" in2="SourceGraphic" operator="in" />
                        <feComponentTransfer>
                            <feFuncA type="linear" slope={noiseStrength * 10} />
                        </feComponentTransfer>
                    </filter>
                </defs>
            </svg>

            <div style={{
                position: "absolute", inset: 0,
                background: `radial-gradient(ellipse at center,
                    transparent 40%, rgba(0,0,0,${vignetteStrength}) 150%)`,
            }} />

            <div style={{
                position: "absolute", inset: 0,
                background: `radial-gradient(ellipse 60% 20% at 50% 0%,
                    rgba(255,255,255,0.06), transparent 70%)`,
                mixBlendMode: "screen",
            }} />

            <div style={{
                position: "absolute", inset: 0,
                opacity: noiseStrength,
                filter: "url(#crt-dither)",
                background: "white",
                mixBlendMode: "overlay",
            }} />

            <StaticNoise opacity={staticOpacity} animated={animatedNoise} grainSize={grainSize} />
        </div>
    );
}