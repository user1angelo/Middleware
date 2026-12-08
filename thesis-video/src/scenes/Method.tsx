import React from "react";
import { Audio, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { wipe } from "@remotion/transitions/wipe";
import { theme } from "../theme";
import { SceneStack, Panel } from "../components/Layers";
import { Entrance } from "../components/Motion";
import { Caption } from "../components/Caption";
import { LEAD_IN_FRAMES } from "../data/timing";

const INNER_TRANS = 8;
const BEAT_1 = 184; // testbed topology
const BEAT_2 = 184; // ransomware families

const VMS = [
  { label: "VM1\nController", x: 0, y: -170 },
  { label: "VM2\nSuricata", x: -260, y: -40 },
  { label: "VM3\nVictim", x: -150, y: 150 },
  { label: "VM4\nVictim", x: 150, y: 150 },
  { label: "VM5\nPostgreSQL", x: 260, y: -40 },
];

const FAMILIES = ["WannaCry", "NotPetya", "BadRabbit"];

const Corner: React.FC<{ corner: "tl" | "tr" | "bl" | "br" }> = ({ corner }) => {
  const isTop = corner[0] === "t";
  const isLeft = corner[1] === "l";
  return (
    <div
      style={{
        position: "absolute",
        width: 16,
        height: 16,
        top: isTop ? -1 : "auto",
        bottom: isTop ? "auto" : -1,
        left: isLeft ? -1 : "auto",
        right: isLeft ? "auto" : -1,
        borderTop: isTop ? `1.5px solid ${theme.colors.primary}99` : "none",
        borderBottom: isTop ? "none" : `1.5px solid ${theme.colors.primary}99`,
        borderLeft: isLeft ? `1.5px solid ${theme.colors.primary}99` : "none",
        borderRight: isLeft ? "none" : `1.5px solid ${theme.colors.primary}99`,
      }}
    />
  );
};

const VmNode: React.FC<{ label: string; x: number; y: number; delay: number }> = ({ label, x, y, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: theme.spring.arrive });
  const [id, role] = label.split("\n");
  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${p})`,
        opacity: p,
        width: 158,
        height: 92,
      }}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 4,
          background: theme.colors.panel,
        }}
      >
        <Corner corner="tl" />
        <Corner corner="tr" />
        <Corner corner="bl" />
        <Corner corner="br" />
        <div
          style={{
            fontFamily: theme.fonts.mono,
            fontWeight: 500,
            fontSize: 12,
            letterSpacing: "0.06em",
            color: theme.colors.primary,
            opacity: 0.8,
          }}
        >
          {id}
        </div>
        <div
          style={{
            fontFamily: theme.fonts.body,
            fontSize: 17,
            fontWeight: 600,
            letterSpacing: theme.tracking(17),
            color: theme.colors.text,
          }}
        >
          {role}
        </div>
      </div>
    </div>
  );
};

const TestbedBeat: React.FC = () => (
  <>
    <div style={{ position: "absolute", top: 64, left: 0, right: 0, textAlign: "center" }}>
      <Entrance delay={0} distance={14}>
        <div
          style={{
            fontFamily: theme.fonts.display,
            fontWeight: 700,
            fontSize: 36,
            letterSpacing: theme.tracking(36),
            color: theme.colors.text,
          }}
        >
          Virtual SDN Testbed
        </div>
      </Entrance>
    </div>
    {VMS.map((v, i) => (
      <VmNode key={v.label} {...v} delay={6 + i * 6} />
    ))}
  </>
);

const FamiliesBeat: React.FC = () => (
  <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 36 }}>
    <Entrance delay={0} distance={14}>
      <div
        style={{
          fontFamily: theme.fonts.display,
          fontWeight: 700,
          fontSize: 34,
          letterSpacing: theme.tracking(34),
          color: theme.colors.text,
        }}
      >
        30 trials, 3 ransomware families
      </div>
    </Entrance>
    <div style={{ display: "flex", gap: 24 }}>
      {FAMILIES.map((f, i) => (
        <Entrance key={f} delay={10 + i * 6} distance={12}>
          <Panel color={theme.colors.danger} radius={2} padding="16px 34px">
            <div
              style={{
                color: theme.colors.danger,
                fontFamily: theme.fonts.mono,
                fontWeight: 600,
                fontSize: 22,
                letterSpacing: theme.tracking(22),
              }}
            >
              {f}
            </div>
          </Panel>
        </Entrance>
      ))}
    </div>
  </div>
);

export const Method: React.FC = () => {
  return (
    <SceneStack tint={theme.colors.primary}>
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={BEAT_1}>
          <TestbedBeat />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={wipe({ direction: "from-left" })}
          timing={linearTiming({ durationInFrames: INNER_TRANS })}
        />
        <TransitionSeries.Sequence durationInFrames={BEAT_2}>
          <FamiliesBeat />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <Caption text="5 VMs · 3 ransomware families · 30 trials" delay={LEAD_IN_FRAMES + 70} />
      <Sequence from={LEAD_IN_FRAMES}>
        <Audio src={staticFile("audio/05_method.mp3")} volume={1} />
      </Sequence>
    </SceneStack>
  );
};
