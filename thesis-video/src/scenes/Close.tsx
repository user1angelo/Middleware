import React from "react";
import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { theme } from "../theme";
import { SceneStack } from "../components/Layers";
import { Entrance, Typewriter } from "../components/Motion";
import { LEAD_IN_FRAMES, sceneDurations } from "../data/timing";

export const Close: React.FC = () => {
  const frame = useCurrentFrame();
  const total = sceneDurations.close;
  const fadeOut = interpolate(frame, [total - 28, total - 2], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneStack tint={theme.colors.primary}>
      <div style={{ opacity: fadeOut, width: "100%", height: "100%" }}>
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 28,
            padding: "0 180px",
          }}
        >
          <Typewriter
            text="An Extensible SOAR SDK with SDN Enforcement for Automated Response to Ransomware Alerts"
            delay={2}
            cps={34}
            cursor={false}
            style={{
              fontFamily: theme.fonts.display,
              fontWeight: 600,
              fontSize: 40,
              color: theme.colors.text,
              textAlign: "center",
              letterSpacing: theme.tracking(40),
              lineHeight: 1.25,
            }}
          />
          <Entrance delay={LEAD_IN_FRAMES + 75} distance={8}>
            <div
              style={{
                fontFamily: theme.fonts.mono,
                fontWeight: 600,
                fontSize: 24,
                letterSpacing: theme.tracking(24),
                color: theme.colors.primary,
                textShadow: `0 0 20px ${theme.colors.glow}`,
              }}
            >
              &gt; thank_you();
            </div>
          </Entrance>
        </div>
      </div>
      <Sequence from={LEAD_IN_FRAMES}>
        <Audio src={staticFile("audio/08_close.mp3")} volume={1} />
      </Sequence>
    </SceneStack>
  );
};
