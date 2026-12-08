import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { theme } from "../theme";

export const BgMesh: React.FC<{ tint?: string }> = ({ tint = theme.colors.primary }) => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 140) * 30;
  return (
    <AbsoluteFill style={{ background: theme.colors.bg }}>
      <div
        style={{
          position: "absolute",
          width: 1100,
          height: 1100,
          borderRadius: "50%",
          top: -480,
          left: -380 + drift,
          filter: "blur(150px)",
          background: `radial-gradient(circle, ${tint}14, transparent 68%)`,
        }}
      />
    </AbsoluteFill>
  );
};

// CRT scanlines — static, restrained. No flicker: "minimal & restrained" motion.
export const Scanlines: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      backgroundImage: "repeating-linear-gradient(180deg, rgba(0,0,0,0.35) 0px, transparent 1px, transparent 3px)",
      mixBlendMode: "multiply",
      opacity: 0.5,
    }}
  />
);

export const Grade: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill
      style={{
        backgroundColor: theme.colors.primary,
        mixBlendMode: "soft-light",
        opacity: 0.045,
      }}
    />
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, rgba(0,0,0,0.3), transparent 22%, transparent 78%, rgba(0,0,0,0.38))",
      }}
    />
  </AbsoluteFill>
);

export const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  const noise = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E")`;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        backgroundImage: noise,
        backgroundSize: "220px",
        backgroundPosition: `${(frame * 5) % 220}px ${(frame * 9) % 220}px`,
        opacity: 0.02,
        mixBlendMode: "overlay",
      }}
    />
  );
};

// CRT-style edge darkening — a touch heavier than a normal vignette so the
// tube-curvature feel reads without resorting to a visible barrel distortion.
export const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background:
        "radial-gradient(ellipse at center, transparent 48%, rgba(0,0,0,0.5) 100%)",
    }}
  />
);

export const SceneStack: React.FC<{
  tint?: string;
  children: React.ReactNode;
}> = ({ tint, children }) => (
  <AbsoluteFill>
    <BgMesh tint={tint} />
    <AbsoluteFill>{children}</AbsoluteFill>
    <Grade />
    <Scanlines />
    <Grain />
    <Vignette />
  </AbsoluteFill>
);

// A terminal panel: flat fill, a thin hairline border, optional corner ticks
// — no blur, no glass. Deliberately flat, the way a real CRT readout is flat.
export const Panel: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
  radius?: number;
  padding?: number | string;
  color?: string;
  ticks?: boolean;
}> = ({ children, style, radius = 4, padding = 24, color = theme.colors.primary, ticks }) => (
  <div
    style={{
      position: "relative",
      borderRadius: radius,
      padding,
      background: theme.colors.panel,
      border: `1px solid ${color}48`,
      ...style,
    }}
  >
    {ticks && (
      <>
        <Tick corner="tl" color={color} />
        <Tick corner="tr" color={color} />
        <Tick corner="bl" color={color} />
        <Tick corner="br" color={color} />
      </>
    )}
    {children}
  </div>
);

const Tick: React.FC<{ corner: "tl" | "tr" | "bl" | "br"; color: string }> = ({ corner, color }) => {
  const isTop = corner[0] === "t";
  const isLeft = corner[1] === "l";
  return (
    <div
      style={{
        position: "absolute",
        width: 10,
        height: 10,
        top: isTop ? -1 : "auto",
        bottom: isTop ? "auto" : -1,
        left: isLeft ? -1 : "auto",
        right: isLeft ? "auto" : -1,
        borderTop: isTop ? `1.5px solid ${color}` : "none",
        borderBottom: isTop ? "none" : `1.5px solid ${color}`,
        borderLeft: isLeft ? `1.5px solid ${color}` : "none",
        borderRight: isLeft ? "none" : `1.5px solid ${color}`,
      }}
    />
  );
};
