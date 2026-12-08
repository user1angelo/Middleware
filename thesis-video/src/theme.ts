import { Easing } from "remotion";

export const theme = {
  colors: {
    bg: "#030402",
    bgAlt: "#070A06",
    primary: "#39FF6A", // phosphor green — the terminal's own color
    primaryDim: "#1FA64A",
    danger: "#FFB000", // terminal amber — alerts, not red: stays in the phosphor family
    success: "#39FF6A",
    text: "#D7F5DE",
    textDim: "#5F8A68",
    glow: "rgba(57, 255, 106, 0.22)",
    dangerGlow: "rgba(255, 176, 0, 0.22)",
    successGlow: "rgba(57, 255, 106, 0.22)",
    // Terminal panel tokens — flat, hairline-bordered, no glass/blur.
    panel: "rgba(8, 16, 10, 0.72)",
    panelBorder: "rgba(57, 255, 106, 0.28)",
  },
  fonts: {
    // One monospace voice throughout — this is the whole point of the vibe.
    display: "JetBrains Mono",
    body: "JetBrains Mono",
    mono: "JetBrains Mono",
  },
  tracking: (px: number) => {
    if (px >= 64) return "-0.01em";
    if (px >= 32) return "0em";
    return "0.04em";
  },
  ease: {
    out: Easing.bezier(0.16, 1, 0.3, 1),
    inOut: Easing.bezier(0.83, 0, 0.17, 1),
    in: Easing.bezier(0.7, 0, 0.84, 0),
  },
  // Minimal & restrained: critically damped everywhere, no bounce at all.
  // One shared feel instead of multiple personalities.
  spring: {
    settle: { damping: 32, stiffness: 150, mass: 1 },
    quick: { damping: 26, stiffness: 190, mass: 0.7 },
    arrive: { damping: 30, stiffness: 160, mass: 0.9 },
    smooth: { damping: 32, stiffness: 150, mass: 1 },
    snappy: { damping: 26, stiffness: 190, mass: 0.7 },
    bouncy: { damping: 30, stiffness: 160, mass: 0.9 },
  },
} as const;
