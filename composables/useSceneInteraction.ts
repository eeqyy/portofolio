import { ref } from "vue";

export type CursorZone = "default" | "pointer" | "card" | "mascot" | "lighthouse" | "sky";

const cursorZone = ref<CursorZone>("default");
const isHoveringLighthouse = ref(false);
const isPlayingWithSky = ref(false);
const projectTrackOffset = ref(0);
const activeProjectIndex = ref(0);
const scrollDirection = ref<1 | -1>(1);

export function useSceneInteraction() {
  return {
    cursorZone,
    isHoveringLighthouse,
    isPlayingWithSky,
    projectTrackOffset,
    activeProjectIndex,
    scrollDirection,
  };
}
