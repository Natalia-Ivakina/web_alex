export default function CRTBarrelFake({ strength = 0.09 }) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        zIndex: 10,
        boxShadow: `
            inset 0 0 60px rgba(100,200,255,0.06),
            inset 0 0 150px rgba(0,0,0,0.35),
            inset 0 0 4px rgba(100,200,255,0.15)
            `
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


