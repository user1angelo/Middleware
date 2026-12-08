import React from "react";
import { Audio, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { wipe } from "@remotion/transitions/wipe";
import { theme } from "../theme";
import { SceneStack, Panel } from "../components/Layers";
import { Caption } from "../components/Caption";
import { LEAD_IN_FRAMES } from "../data/timing";

const TOOLS = ["SIEM", "NIDS", "FIREWALL", "EDR", "PROXY"];
const INNER_TRANS = 8;
const BEAT_1 = 198; // clock alone
const BEAT_2 = 199; // disconnected tools

const ToolNode: React.FC<{ index: number; angle: number }> = ({ index, angle }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const delay = 2 + index * 5;
  const p = spring({ frame: frame - delay, fps, config: theme.spring.arrive });
  const radius = 280;
  const x = Math.cos(angle) * radius;
  const y = Math.sin(angle) * radius;
  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${p})`,
        opacity: p,
      }}
    >
      <Panel color={theme.colors.danger} radius={2} padding="18px 24px" ticks>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 6,
              height: 6,
              background: theme.colors.danger,
              opacity: 0.55 + Math.sin(frame / 11 + index) * 0.35,
            }}
          />
          <div
            style={{
              fontFamily: theme.fonts.mono,
              fontWeight: 600,
              fontSize: 18,
              letterSpacing: theme.tracking(18),
              color: theme.colors.text,
            }}
          >
            {TOOLS[index]}
          </div>
        </div>
      </Panel>
    </div>
  );
};

// Beat 1 — the clock alone, large and central. Urgency, isolated.
const ClockBeat: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: theme.spring.settle });
  const tickAngle = (frame / fps) * 140;
  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        transform: `translate(-50%, -50%) scale(${p})`,
        opacity: p,
      }}
    >
      <Panel
        color={theme.colors.danger}
        radius={999}
        padding={0}
        style={{
          width: 280,
          height: 280,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: 3,
            height: 96,
            background: theme.colors.danger,
            bottom: "50%",
            left: "50%",
            transformOrigin: "bottom center",
            transform: `translateX(-50%) rotate(${tickAngle}deg)`,
            opacity: 0.9,
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: theme.colors.textDim,
          }}
        />
      </Panel>
    </div>
  );
};

// Beat 2 — the disconnected tools, ringed around empty center.
const ToolsBeat: React.FC = () => (
  <>
    {TOOLS.map((_, i) => (
      <ToolNode key={i} index={i} angle={(Math.PI * 2 * i) / TOOLS.length - Math.PI / 2} />
    ))}
  </>
);

export const Hook: React.FC = () => {
  return (
    <SceneStack tint={theme.colors.danger}>
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={BEAT_1}>
          <ClockBeat />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={wipe({ direction: "from-bottom" })}
          timing={linearTiming({ durationInFrames: INNER_TRANS })}
        />
        <TransitionSeries.Sequence durationInFrames={BEAT_2}>
          <ToolsBeat />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <Caption text="Disconnected tools. Manual response. No time to spare." delay={LEAD_IN_FRAMES + 10} color={theme.colors.danger} />
      <Sequence from={LEAD_IN_FRAMES}>
        <Audio src={staticFile("audio/01_hook.mp3")} volume={1} />
      </Sequence>
    </SceneStack>
  );
};
