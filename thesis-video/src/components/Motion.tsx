import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";

export const Entrance: React.FC<{
  delay?: number;
  children: React.ReactNode;
  distance?: number;
  style?: React.CSSProperties;
}> = ({ delay = 0, children, distance = 16, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: theme.spring.settle });
  return (
    <div
      style={{
        opacity: p,
        transform: `translateY(${interpolate(p, [0, 1], [distance, 0])}px) scale(${interpolate(
          p,
          [0, 1],
          [0.975, 1]
        )})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const ExitWrap: React.FC<{
  totalFrames: number;
  children: React.ReactNode;
  exitFrames?: number;
}> = ({ totalFrames, children, exitFrames = 10 }) => {
  // The scene-to-scene wipe (TransitionSeries, see Root.tsx) now carries the
  // big exit motion — this only needs a quick fade so content doesn't hang
  // on screen through the wipe, not a competing slide.
  const frame = useCurrentFrame();
  const o = interpolate(
    frame,
    [totalFrames - exitFrames, totalFrames - 2],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  return (
    <div style={{ opacity: o, width: "100%", height: "100%" }}>
      {children}
    </div>
  );
};

export const WordReveal: React.FC<{
  text: string;
  delay?: number;
  per?: number;
  style?: React.CSSProperties;
}> = ({ text, delay = 0, per = 3, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 14, justifyContent: "center", ...style }}>
      {text.split(" ").map((word, i) => {
        const p = spring({ frame: frame - delay - i * per, fps, config: theme.spring.quick });
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: p,
              transform: `translateY(${interpolate(p, [0, 1], [16, 0])}px)`,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

// Terminal-authentic headline reveal: characters appear at a steady pace
// with a blinking cursor, instead of a spring pop per word. This is the
// vibe's signature motion — restrained, mechanical, legible.
export const Typewriter: React.FC<{
  text: string;
  delay?: number;
  cps?: number;
  cursor?: boolean;
  style?: React.CSSProperties;
}> = ({ text, delay = 0, cps = 22, cursor = true, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const elapsed = Math.max(0, frame - delay);
  const shown = Math.min(text.length, Math.floor((elapsed / fps) * cps));
  const done = shown >= text.length;
  const blink = Math.floor(frame / 12) % 2 === 0;
  if (frame < delay) return <div style={style} />;
  return (
    <div style={{ whiteSpace: "pre-wrap", ...style }}>
      {text.slice(0, shown)}
      {cursor && <span style={{ opacity: done ? (blink ? 1 : 0) : 1 }}>▌</span>}
    </div>
  );
};

export const Counter: React.FC<{
  target: number;
  delay?: number;
  suffix?: string;
  decimals?: number;
  style?: React.CSSProperties;
}> = ({ target, delay = 0, suffix = "", decimals = 0, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 34, stiffness: 72, mass: 1 } });
  const value = interpolate(p, [0, 1], [0, target]);
  return (
    <span style={{ fontVariantNumeric: "tabular-nums", ...style }}>
      {value.toFixed(decimals)}
      {suffix}
    </span>
  );
};

export const breathe = (frame: number, amp = 0.015, period = 22) =>
  1 + Math.sin(frame / period) * amp;

export const float = (frame: number, amp = 3, period = 30) =>
  Math.sin(frame / period) * amp;
