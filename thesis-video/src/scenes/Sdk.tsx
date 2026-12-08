import React from "react";
import { Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { wipe } from "@remotion/transitions/wipe";
import { theme } from "../theme";
import { SceneStack, Panel } from "../components/Layers";
import { Caption } from "../components/Caption";
import { LEAD_IN_FRAMES } from "../data/timing";

const INNER_TRANS = 8;
const BEAT_1 = 180; // headline alone
const BEAT_2 = 181; // code panel

const CONTRACTS = [
  { kind: "interface", name: "PluggableModule", sub: "the lifecycle contract" },
  { kind: "interface", name: "CoreSystemApi", sub: "publish / subscribe gateway" },
  { kind: "type", name: "Event<T>", sub: "one typed envelope" },
];

const Line: React.FC<{
  kind: string;
  name: string;
  sub: string;
  delay: number;
  lineNo: number;
}> = ({ kind, name, sub, delay, lineNo }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: theme.spring.settle });
  const x = interpolate(p, [0, 1], [-18, 0]);
  return (
    <div style={{ display: "flex", alignItems: "baseline", gap: 24, opacity: p, transform: `translateX(${x}px)` }}>
      <span
        style={{
          fontFamily: theme.fonts.mono,
          fontSize: 17,
          color: theme.colors.textDim,
          opacity: 0.5,
          width: 24,
          textAlign: "right",
        }}
      >
        {lineNo}
      </span>
      <span style={{ fontFamily: theme.fonts.mono, fontSize: 26, whiteSpace: "pre" }}>
        <span style={{ color: theme.colors.textDim }}>{kind} </span>
        <span style={{ color: theme.colors.primary, fontWeight: 700 }}>{name}</span>
        <span style={{ color: theme.colors.textDim }}> {"{ "}</span>
        <span style={{ color: theme.colors.text, fontFamily: theme.fonts.body, fontWeight: 400, fontSize: 20 }}>
          {" "}
          // {sub}
        </span>
      </span>
    </div>
  );
};

const HeadlineBeat: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - 2, fps, config: theme.spring.settle });
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          fontFamily: theme.fonts.display,
          fontWeight: 700,
          fontSize: 56,
          letterSpacing: theme.tracking(56),
          color: theme.colors.text,
          opacity: p,
          transform: `translateY(${interpolate(p, [0, 1], [18, 0])}px)`,
        }}
      >
        Three interfaces. One contract.
      </div>
    </div>
  );
};

const CodeBeat: React.FC = () => (
  <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
    <Panel radius={4} padding="36px 48px" ticks style={{ display: "flex", flexDirection: "column", gap: 26 }}>
      {CONTRACTS.map((c, i) => (
        <Line key={c.name} {...c} lineNo={i + 1} delay={4 + i * 11} />
      ))}
    </Panel>
  </div>
);

export const Sdk: React.FC = () => {
  return (
    <SceneStack tint={theme.colors.primary}>
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={BEAT_1}>
          <HeadlineBeat />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={wipe({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: INNER_TRANS })}
        />
        <TransitionSeries.Sequence durationInFrames={BEAT_2}>
          <CodeBeat />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <Caption text="Learn three interfaces. Integrate anything." delay={LEAD_IN_FRAMES + 60} />
      <Sequence from={LEAD_IN_FRAMES}>
        <Audio src={staticFile("audio/04_sdk.mp3")} volume={1} />
      </Sequence>
    </SceneStack>
  );
};
