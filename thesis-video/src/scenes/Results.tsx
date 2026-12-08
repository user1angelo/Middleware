import React from "react";
import { Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { wipe } from "@remotion/transitions/wipe";
import { theme } from "../theme";
import { SceneStack } from "../components/Layers";
import { Counter, Entrance } from "../components/Motion";
import { Caption } from "../components/Caption";
import { LEAD_IN_FRAMES } from "../data/timing";

const INNER_TRANS = 8;
const BEAT_1 = 253; // hero stat
const BEAT_2 = 254; // comparison bars

const BARS = [
  { label: "This System", seconds: 2, display: "~2s", color: theme.colors.success, hero: true },
  { label: "Fastest Ransomware Encryption", seconds: 350, display: "5m 50s", color: theme.colors.danger },
  { label: "Manual SOC Response", seconds: 1105, display: "18m 25s", color: theme.colors.textDim },
];

const MAX_SECONDS = 1105;

const Bar: React.FC<{
  label: string;
  seconds: number;
  display: string;
  color: string;
  delay: number;
  hero?: boolean;
}> = ({ label, seconds, display, color, delay, hero }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: theme.spring.settle });
  const widthPct = interpolate(p, [0, 1], [0, (seconds / MAX_SECONDS) * 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div style={{ width: 960, display: "flex", flexDirection: "column", gap: 10 }}>
      <div
        style={{
          fontFamily: theme.fonts.body,
          fontWeight: 500,
          fontSize: 19,
          letterSpacing: theme.tracking(19),
          color: theme.colors.textDim,
        }}
      >
        {label}
      </div>
      <div style={{ width: "100%", height: 32, display: "flex", alignItems: "center", gap: 16 }}>
        <div
          style={{
            flex: 1,
            height: 32,
            background: theme.colors.panel,
            border: `1px solid ${theme.colors.panelBorder}`,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${Math.max(widthPct, 0.8)}%`,
              height: "100%",
              background: color,
              boxShadow: hero ? `0 0 16px ${color}55` : "none",
            }}
          />
        </div>
        <span
          style={{
            fontFamily: theme.fonts.body,
            fontWeight: 700,
            fontVariantNumeric: "tabular-nums",
            fontSize: 21,
            letterSpacing: theme.tracking(21),
            color,
            opacity: p,
            minWidth: 90,
            textAlign: "left",
          }}
        >
          {display}
        </span>
      </div>
    </div>
  );
};

const HeroBeat: React.FC = () => (
  <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
    <Entrance delay={0} distance={24}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        <Counter
          target={100}
          delay={4}
          suffix="%"
          style={{
            fontFamily: theme.fonts.display,
            fontWeight: 700,
            fontSize: 168,
            letterSpacing: theme.tracking(168),
            color: theme.colors.success,
            textShadow: `0 0 54px ${theme.colors.successGlow}`,
          }}
        />
        <span
          style={{
            fontFamily: theme.fonts.body,
            fontWeight: 500,
            fontSize: 26,
            letterSpacing: theme.tracking(26),
            color: theme.colors.textDim,
          }}
        >
          true-positive detection rate
        </span>
      </div>
    </Entrance>
  </div>
);

const CompareBeat: React.FC = () => (
  <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 36 }}>
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {BARS.map((b, i) => (
        <Bar key={b.label} {...b} delay={4 + i * 16} />
      ))}
    </div>
    <Entrance delay={60} distance={10}>
      <div
        style={{
          fontFamily: theme.fonts.body,
          fontWeight: 500,
          fontSize: 16,
          letterSpacing: theme.tracking(16),
          color: theme.colors.textDim,
          opacity: 0.75,
          maxWidth: 960,
          textAlign: "center",
        }}
      >
        *Alert-to-isolation, dominated by upstream detection latency — the SDK's own pipeline stages add ~10–100ms
      </div>
    </Entrance>
  </div>
);

export const Results: React.FC = () => {
  return (
    <SceneStack tint={theme.colors.success}>
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={BEAT_1}>
          <HeroBeat />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={wipe({ direction: "from-bottom" })}
          timing={linearTiming({ durationInFrames: INNER_TRANS })}
        />
        <TransitionSeries.Sequence durationInFrames={BEAT_2}>
          <CompareBeat />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <Caption text="2 seconds. That's the window that matters." delay={LEAD_IN_FRAMES + 160} color={theme.colors.success} />
      <Sequence from={LEAD_IN_FRAMES}>
        <Audio src={staticFile("audio/06_results.mp3")} volume={1} />
      </Sequence>
    </SceneStack>
  );
};
