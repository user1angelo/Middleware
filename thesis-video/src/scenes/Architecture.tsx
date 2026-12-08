import React from "react";
import { Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { wipe } from "@remotion/transitions/wipe";
import { theme } from "../theme";
import { SceneStack } from "../components/Layers";
import { Caption } from "../components/Caption";
import { LEAD_IN_FRAMES } from "../data/timing";

const INNER_TRANS = 8;
const BEAT_1 = 220; // core alone
const BEAT_2 = 220; // + top satellites
const BEAT_3 = 220; // full diagram

const RADIUS = 330;
const HEX_CLIP = "polygon(25% 2%, 75% 2%, 100% 50%, 75% 98%, 25% 98%, 0% 50%)";

const Beam: React.FC<{ angle: number; delay: number }> = ({ angle, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: theme.spring.settle });
  const len = RADIUS - 110;
  const pulsePos = (frame - delay) % 60;
  const pulseOpacity = p > 0.5 ? interpolate(pulsePos, [0, 30, 60], [0.12, 0.75, 0.12]) : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        width: len * p,
        height: 1.5,
        background: `linear-gradient(90deg, ${theme.colors.primary}00, ${theme.colors.primary}${Math.round(
          pulseOpacity * 255
        )
          .toString(16)
          .padStart(2, "0")})`,
        transformOrigin: "0% 50%",
        transform: `rotate(${(angle * 180) / Math.PI}deg) translateY(-50%)`,
      }}
    />
  );
};

const Node: React.FC<{
  label: string;
  x: number;
  y: number;
  delay: number;
  core?: boolean;
}> = ({ label, x, y, delay, core }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: theme.spring.arrive });
  const breathe = 1 + Math.sin(frame / 24 + x) * 0.01;
  const size = core ? 182 : 168;
  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${p * breathe})`,
        opacity: p,
      }}
    >
      <div
        style={{
          width: size,
          height: core ? size : size * 0.74,
          clipPath: core ? "circle(50%)" : HEX_CLIP,
          background: core ? "rgba(57,255,106,0.05)" : theme.colors.panel,
          outline: `1px solid ${core ? theme.colors.primary + "80" : theme.colors.panelBorder}`,
          outlineOffset: -1,
          boxShadow: core ? `0 0 40px ${theme.colors.glow}` : "none",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          padding: core ? 12 : "8px 26px",
          fontFamily: theme.fonts.mono,
          fontWeight: 600,
          fontSize: core ? 19 : 13,
          letterSpacing: theme.tracking(core ? 19 : 13),
          lineHeight: 1.3,
          color: theme.colors.text,
        }}
      >
        {label}
      </div>
    </div>
  );
};

const Y = -20;

// Beat 1 — the bus alone. The one thing everything else depends on.
const CoreBeat: React.FC = () => (
  <Node label="Message Bus" x={0} y={Y} delay={0} core />
);

// Beat 2 — the two satellites that read the bus: policy + history.
const TopBeat: React.FC = () => (
  <>
    <Beam angle={-Math.PI / 2} delay={14} />
    <Beam angle={0} delay={14} />
    <Node label="Message Bus" x={0} y={Y} delay={0} core />
    <Node label="Workflow Engine" x={0} y={-RADIUS * 0.72 + Y} delay={18} />
    <Node label="Threat Context Store" x={RADIUS} y={Y} delay={18} />
  </>
);

// Beat 3 — the full diagram: every node connected.
const FullBeat: React.FC = () => (
  <>
    <Beam angle={-Math.PI / 2} delay={0} />
    <Beam angle={0} delay={0} />
    <Beam angle={Math.PI / 2} delay={10} />
    <Beam angle={Math.PI} delay={10} />
    <Node label="Message Bus" x={0} y={Y} delay={0} core />
    <Node label="Workflow Engine" x={0} y={-RADIUS * 0.72 + Y} delay={0} />
    <Node label="Threat Context Store" x={RADIUS} y={Y} delay={0} />
    <Node label="Module Registry" x={0} y={RADIUS * 0.72 + Y} delay={14} />
    <Node label="Pluggable Modules" x={-RADIUS} y={Y} delay={14} />
  </>
);

export const Architecture: React.FC = () => {
  return (
    <SceneStack tint={theme.colors.primary}>
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={BEAT_1}>
          <CoreBeat />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={wipe({ direction: "from-top" })}
          timing={linearTiming({ durationInFrames: INNER_TRANS })}
        />
        <TransitionSeries.Sequence durationInFrames={BEAT_2}>
          <TopBeat />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={wipe({ direction: "from-bottom" })}
          timing={linearTiming({ durationInFrames: INNER_TRANS })}
        />
        <TransitionSeries.Sequence durationInFrames={BEAT_3}>
          <FullBeat />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <Caption text="Event-driven. Policy-as-code. Pluggable by design." delay={LEAD_IN_FRAMES + 120} />
      <Sequence from={LEAD_IN_FRAMES}>
        <Audio src={staticFile("audio/03_architecture.mp3")} volume={1} />
      </Sequence>
    </SceneStack>
  );
};
