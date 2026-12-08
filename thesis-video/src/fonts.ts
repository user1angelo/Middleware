import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";

// Terminal vibe — one monospace voice for display and body alike.
export const loadFonts = () => {
  loadMono(undefined, { weights: ["400", "500", "600", "700", "800"], subsets: ["latin"] });
};
