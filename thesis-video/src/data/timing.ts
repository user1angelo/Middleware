// Voiceover durations (seconds), from ElevenLabs (Ryan - American Documentary
// Narrator, eleven_v4). Regenerate via the ElevenLabs connector if VO text changes.

export const FPS = 30;

export const VO_SECONDS = {
  hook: 12.48,
  objective: 15.36,
  architecture: 21.52,
  sdk: 11.28,
  method: 11.52,
  results: 16.16,
  conclusion: 13.36,
  close: 6.24,
} as const;

const LEAD_IN = 10; // frames of visual motion before VO starts
const TAIL = 20; // hold frames after VO ends before cut
const TAIL_LAST = 30; // final scene gets a longer fade-to-black tail

function toFrames(sec: number) {
  return Math.ceil(sec * FPS);
}

export const voFrames = {
  hook: toFrames(VO_SECONDS.hook),
  objective: toFrames(VO_SECONDS.objective),
  architecture: toFrames(VO_SECONDS.architecture),
  sdk: toFrames(VO_SECONDS.sdk),
  method: toFrames(VO_SECONDS.method),
  results: toFrames(VO_SECONDS.results),
  conclusion: toFrames(VO_SECONDS.conclusion),
  close: toFrames(VO_SECONDS.close),
};

export const sceneDurations = {
  hook: LEAD_IN + voFrames.hook + TAIL,
  objective: LEAD_IN + voFrames.objective + TAIL,
  architecture: LEAD_IN + voFrames.architecture + TAIL,
  sdk: LEAD_IN + voFrames.sdk + TAIL,
  method: LEAD_IN + voFrames.method + TAIL,
  results: LEAD_IN + voFrames.results + TAIL,
  conclusion: LEAD_IN + voFrames.conclusion + TAIL,
  close: LEAD_IN + voFrames.close + TAIL_LAST,
};

export const sceneOrder = [
  "hook",
  "objective",
  "architecture",
  "sdk",
  "method",
  "results",
  "conclusion",
  "close",
] as const;

export const sceneStart: Record<string, number> = {};
{
  let acc = 0;
  for (const name of sceneOrder) {
    sceneStart[name] = acc;
    acc += sceneDurations[name];
  }
}

export const TOTAL_FRAMES = sceneOrder.reduce(
  (sum, name) => sum + sceneDurations[name],
  0
);

export const LEAD_IN_FRAMES = LEAD_IN;
export const TAIL_FRAMES = TAIL;
