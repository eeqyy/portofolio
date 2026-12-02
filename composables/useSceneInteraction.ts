import { ref } from "vue";

export type CursorZone = "default" | "pointer" | "card" | "mascot" | "lighthouse" | "sky";

const cursorZone = ref<CursorZone>("default");
const isHoveringLighthouse = ref(false);
const isPlayingWithSky = ref(false);

export function useSceneInteraction() {
  return {
    cursorZone,
    isHoveringLighthouse,
    isPlayingWithSky,
  };
}
