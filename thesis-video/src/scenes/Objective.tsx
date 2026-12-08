import React from "react";
import { Audio, Sequence, staticFile } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { wipe } from "@remotion/transitions/wipe";
import { theme } from "../theme";
import { SceneStack, Panel } from "../components/Layers";
import { Entrance, Typewriter } from "../components/Motion";
import { Caption } from "../components/Caption";
import { LEAD_IN_FRAMES } from "../data/timing";

const INNER_TRANS = 8;
const BEAT_1 = 158; // headline alone
const BEAT_2 = 158; // SDK card alone
const BEAT_3 = 159; // both cards + arrow

const Card: React.FC<{ label: string; sub: string; hero?: boolean }> = ({ label, sub, hero }) => {
  const color = hero ? theme.colors.primary : theme.colors.text;
  return (
    <Panel
      color={hero ? theme.colors.primary : theme.colors.textDim}
      radius={3}
      padding={0}
      ticks={hero}
      style={{
        width: 290,
        height: 170,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        opacity: hero ? 1 : 0.7,
      }}
    >
      <div
        style={{
          fontFamily: theme.fonts.display,
          fontWeight: 700,
          fontSize: 26,
          letterSpacing: theme.tracking(26),
          color,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontFamily: theme.fonts.body,
          fontWeight: 500,
          fontSize: 16,
          letterSpacing: theme.tracking(16),
          color: theme.colors.textDim,
        }}
      >
        {sub}
      </div>
    </Panel>
  );
};

const HeadlineBeat: React.FC = () => (
  <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
    <Typewriter
      text="An SDK developers can build on"
      delay={2}
      cps={20}
      style={{
        fontFamily: theme.fonts.display,
        fontWeight: 600,
        fontSize: 58,
        color: theme.colors.text,
        letterSpacing: theme.tracking(58),
        maxWidth: 1200,
        textAlign: "center",
      }}
    />
  </div>
);

const SdkCardBeat: React.FC = () => (
  <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
    <Entrance delay={4}>
      <Card label="SDK" sub="Plug in any tool" hero />
    </Entrance>
  </div>
);

const PairBeat: React.FC = () => (
  <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 32 }}>
    <Entrance delay={2}>
      <Card label="SDK" sub="Plug in any tool" hero />
    </Entrance>
    <Entrance delay={10} distance={10}>
      <div style={{ fontFamily: theme.fonts.mono, fontSize: 20, color: theme.colors.textDim }}>→</div>
    </Entrance>
    <Entrance delay={14}>
      <Card label="Reference Platform" sub="Proves it works" />
    </Entrance>
  </div>
);

export const Objective: React.FC = () => {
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
          <SdkCardBeat />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={wipe({ direction: "from-left" })}
          timing={linearTiming({ durationInFrames: INNER_TRANS })}
        />
        <TransitionSeries.Sequence durationInFrames={BEAT_3}>
          <PairBeat />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <Caption text="One contract. Any security tool." delay={LEAD_IN_FRAMES + 70} />
      <Sequence from={LEAD_IN_FRAMES}>
        <Audio src={staticFile("audio/02_objective.mp3")} volume={1} />
      </Sequence>
    </SceneStack>
  );
};
