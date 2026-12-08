import React from "react";
import { Composition } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { wipe } from "@remotion/transitions/wipe";
import { loadFonts } from "./fonts";
import { FPS, TOTAL_FRAMES, sceneDurations, sceneOrder } from "./data/timing";
import { Hook } from "./scenes/Hook";
import { Objective } from "./scenes/Objective";
import { Architecture } from "./scenes/Architecture";
import { Sdk } from "./scenes/Sdk";
import { Method } from "./scenes/Method";
import { Results } from "./scenes/Results";
import { Conclusion } from "./scenes/Conclusion";
import { Close } from "./scenes/Close";

loadFonts();

const SCENES: Record<string, React.FC> = {
  hook: Hook,
  objective: Objective,
  architecture: Architecture,
  sdk: Sdk,
  method: Method,
  results: Results,
  conclusion: Conclusion,
  close: Close,
};

// Scene-to-scene wipes — the "dynamic transitions" the terminal vibe asked
// for, like a CRT redraw sweeping to the next readout. Direction cycles so
// consecutive cuts don't repeat the same sweep.
const WIPE_DIRECTIONS = [
  "from-left",
  "from-top",
  "from-right",
  "from-bottom",
  "from-left",
  "from-top",
  "from-right",
] as const;

export const TRANSITION_FRAMES = 12;

export const Thesis: React.FC = () => {
  return (
    <TransitionSeries>
      {sceneOrder.map((name, i) => {
        const SceneComp = SCENES[name];
        return (
          <React.Fragment key={name}>
            <TransitionSeries.Sequence durationInFrames={sceneDurations[name]}>
              <SceneComp />
            </TransitionSeries.Sequence>
            {i < sceneOrder.length - 1 && (
              <TransitionSeries.Transition
                presentation={wipe({ direction: WIPE_DIRECTIONS[i % WIPE_DIRECTIONS.length] })}
                timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
              />
            )}
          </React.Fragment>
        );
      })}
    </TransitionSeries>
  );
};

const COMPOSITION_FRAMES = TOTAL_FRAMES - TRANSITION_FRAMES * (sceneOrder.length - 1);

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Thesis"
      component={Thesis}
      durationInFrames={COMPOSITION_FRAMES}
      fps={FPS}
      width={1920}
      height={1080}
    />
  );
};
