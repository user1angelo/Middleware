import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";
import { Panel } from "./Layers";

// Characters-per-frame pace for the typewriter reveal. Restrained, not fast.
const CPS = 26;

export const Caption: React.FC<{
  text: string;
  delay: number;
  color?: string;
}> = ({ text, delay, color = theme.colors.primary }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const elapsed = Math.max(0, frame - delay);
  const charsShown = Math.min(text.length, Math.floor((elapsed / fps) * CPS));
  const started = frame >= delay;
  const done = charsShown >= text.length;
  const showCursor = started && Math.floor(frame / 12) % 2 === 0;

  if (!started) return null;

  return (
    <div
      style={{
        position: "absolute",
        bottom: 128,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <Panel radius={4} padding="16px 32px">
        <div
          style={{
            fontFamily: theme.fonts.mono,
            fontWeight: 500,
            fontSize: 28,
            letterSpacing: theme.tracking(28),
            color: theme.colors.text,
            whiteSpace: "pre",
          }}
        >
          <span style={{ color, fontWeight: 700 }}>${" "}</span>
          {text.slice(0, charsShown)}
          <span style={{ opacity: done ? (showCursor ? 1 : 0) : 1, color }}>▌</span>
        </div>
      </Panel>
    </div>
  );
};
