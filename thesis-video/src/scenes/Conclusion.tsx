import React from "react";
import { Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { wipe } from "@remotion/transitions/wipe";
import { theme } from "../theme";
import { SceneStack, Panel } from "../components/Layers";
import { Entrance } from "../components/Motion";
import { Caption } from "../components/Caption";
import { LEAD_IN_FRAMES } from "../data/timing";

const INNER_TRANS = 8;
const BEAT_1 = 211; // diagram reconnects
const BEAT_2 = 212; // piloted badge, emphasized

const SATELLITES = [
  { label: "Workflow Engine", angle: -Math.PI / 2 },
  { label: "Threat Context Store", angle: 0 },
  { label: "Module Registry", angle: Math.PI / 2 },
  { label: "Pluggable Modules", angle: Math.PI },
];

const RADIUS = 300;
const HEX_CLIP = "polygon(25% 2%, 75% 2%, 100% 50%, 75% 98%, 25% 98%, 0% 50%)";

const Node: React.FC<{ label: string; x: number; y: number; delay: number; core?: boolean }> = ({
  label,
  x,
  y,
  delay,
  core,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: theme.spring.arrive });
  const size = core ? 164 : 152;
  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "44%",
        transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${p})`,
        opacity: p,
      }}
    >
      <div
        style={{
          width: size,
          height: core ? size : size * 0.74,
          clipPath: core ? "circle(50%)" : HEX_CLIP,
          background: core ? "rgba(57,255,106,0.05)" : theme.colors.panel,
          outline: `1px solid ${core ? theme.colors.success + "80" : theme.colors.panelBorder}`,
          outlineOffset: -1,
          boxShadow: core ? `0 0 36px ${theme.colors.successGlow}` : "none",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          padding: core ? 10 : "8px 22px",
          fontFamily: theme.fonts.mono,
          fontWeight: 600,
          fontSize: core ? 20 : 14,
          letterSpacing: theme.tracking(core ? 20 : 14),
          lineHeight: 1.25,
          color: theme.colors.text,
        }}
      >
        {label}
      </div>
    </div>
  );
};

const DiagramBeat: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const checkP = spring({ frame: frame - 60, fps, config: theme.spring.arrive });
  return (
    <>
      <Node label="Message Bus" x={0} y={0} delay={0} core />
      {SATELLITES.map((s, i) => (
        <Node
          key={s.label}
          label={s.label}
          x={Math.cos(s.angle) * RADIUS}
          y={Math.sin(s.angle) * RADIUS * 0.72}
          delay={6 + i * 5}
        />
      ))}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "44%",
          transform: `translate(${RADIUS * 0.42}px, ${-RADIUS * 0.42}px) translate(-50%, -50%) scale(${checkP})`,
          opacity: checkP,
        }}
      >
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: 3,
            background: theme.colors.success,
            boxShadow: `0 0 30px ${theme.colors.successGlow}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg width="24" height="24" viewBox="0 0 26 26" fill="none">
            <path
              d="M5 13.5L10.5 19L21 7"
              stroke={theme.colors.bg}
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={26}
              strokeDashoffset={interpolate(checkP, [0.35, 1], [26, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })}
            />
          </svg>
        </div>
      </div>
    </>
  );
};

const BadgeBeat: React.FC = () => (
  <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 28 }}>
    <Entrance delay={0} distance={16}>
      <div
        style={{
          fontFamily: theme.fonts.display,
          fontWeight: 700,
          fontSize: 34,
          letterSpacing: theme.tracking(34),
          color: theme.colors.text,
          textAlign: "center",
        }}
      >
        Validated outside the research team
      </div>
    </Entrance>
    <Entrance delay={10}>
      <Panel color={theme.colors.success} radius={2} padding="16px 34px" ticks>
        <div
          style={{
            color: theme.colors.success,
            fontFamily: theme.fonts.mono,
            fontWeight: 600,
            fontSize: 20,
            letterSpacing: theme.tracking(20),
          }}
        >
          piloted_with(2 independent_developers)
        </div>
      </Panel>
    </Entrance>
  </div>
);

export const Conclusion: React.FC = () => {
  return (
    <SceneStack tint={theme.colors.success}>
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={BEAT_1}>
          <DiagramBeat />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={wipe({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: INNER_TRANS })}
        />
        <TransitionSeries.Sequence durationInFrames={BEAT_2}>
          <BadgeBeat />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <Caption text="Fast. Modular. Independently validated." delay={LEAD_IN_FRAMES + 130} color={theme.colors.success} />
      <Sequence from={LEAD_IN_FRAMES}>
        <Audio src={staticFile("audio/07_conclusion.mp3")} volume={1} />
      </Sequence>
    </SceneStack>
  );
};
