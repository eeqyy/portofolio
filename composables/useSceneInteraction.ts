import { useState } from "#imports";

export type CursorZone = "default" | "pointer" | "card" | "mascot" | "lighthouse" | "sky";

export function useSceneInteraction() {
  const cursorZone = useState<CursorZone>("scene-cursor-zone", () => "default");
  const isHoveringLighthouse = useState<boolean>("scene-hover-lighthouse", () => false);
  const isPlayingWithSky = useState<boolean>("scene-playing-sky", () => false);
  const projectTrackOffset = useState<number>("scene-project-track-offset", () => 0);
  const activeProjectIndex = useState<number>("scene-active-project-index", () => 0);
  const scrollDirection = useState<1 | -1>("scene-scroll-direction", () => 1);

  return {
    cursorZone,
    isHoveringLighthouse,
    isPlayingWithSky,
    projectTrackOffset,
    activeProjectIndex,
    scrollDirection,
  };
}
