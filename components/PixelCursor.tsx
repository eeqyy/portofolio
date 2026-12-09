import { defineComponent, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useSceneInteraction, type CursorZone } from "~/composables/useSceneInteraction";

interface TrailDot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

export default defineComponent({
  name: "PixelCursor",
  props: {
    isNight: { type: Boolean, required: true },
  },
  setup(props) {
    const enabled = ref(false);
    const visible = ref(false);
    const mode = ref<CursorZone>("default");
    const posX = ref(-100);
    const posY = ref(-100);
    const canvasRef = ref<HTMLCanvasElement | null>(null);
    const { cursorZone, isHoveringLighthouse, isPlayingWithSky } =
      useSceneInteraction();

    const trail: TrailDot[] = [];
    let mediaQuery: MediaQueryList | null = null;
    let rafId = 0;
    let lastSpawn = 0;

    function syncClass(active: boolean) {
      if (active) {
        document.documentElement.classList.add("has-pixel-cursor");
      } else {
        document.documentElement.classList.remove("has-pixel-cursor");
      }
    }

    function resizeCanvas() {
      const c = canvasRef.value;
      if (!c) return;
      c.width = window.innerWidth;
      c.height = window.innerHeight;
      const ctx = c.getContext("2d");
      if (ctx) ctx.imageSmoothingEnabled = false;
    }

    function detectMode(target: EventTarget | null, y: number) {
      if (!(target instanceof Element)) {
        mode.value = isHoveringLighthouse.value
          ? "lighthouse"
          : y < window.innerHeight * 0.42
            ? "sky"
            : "default";
      } else if (target.closest("[data-cursor='mascot']")) {
        mode.value = "mascot";
      } else if (target.closest("[data-cursor='lighthouse']") || isHoveringLighthouse.value) {
        mode.value = "lighthouse";
      } else if (target.closest("a, button, [role='button']")) {
        mode.value = "pointer";
      } else if (target.closest("[data-cursor='card']")) {
        mode.value = "card";
      } else if (y < window.innerHeight * 0.42) {
        mode.value = "sky";
      } else {
        mode.value = "default";
      }
      cursorZone.value = mode.value;
      isPlayingWithSky.value =
        mode.value === "sky" || mode.value === "lighthouse";
    }

    function onPointerMove(e: PointerEvent) {
      if (!enabled.value || e.pointerType !== "mouse") return;
      visible.value = true;
      posX.value = e.clientX;
      posY.value = e.clientY;
      detectMode(e.target, e.clientY);

      const now = performance.now();
      if (now - lastSpawn > 28) {
        lastSpawn = now;
        trail.push({
          x: e.clientX + 4,
          y: e.clientY + 6,
          vx: (Math.random() - 0.5) * 0.6,
          vy: 0.3 + Math.random() * 0.5,
          life: 1,
          color: props.isNight
            ? mode.value === "mascot"
              ? "#ff8b94"
              : "#ffd56b"
            : mode.value === "sky"
              ? "#ffffff"
              : "#d46b4b",
        });
        if (trail.length > 26) trail.shift();
        startLoop();
      }
    }

    function onLeave() {
      visible.value = false;
      isPlayingWithSky.value = false;
    }

    function tick() {
      const c = canvasRef.value;
      const ctx = c?.getContext("2d");
      if (c && ctx) {
        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, c.width, c.height);

        for (let i = trail.length - 1; i >= 0; i--) {
          const p = trail[i];
          p.x += p.vx;
          p.y += p.vy;
          p.life -= 0.045;
          if (p.life <= 0) {
            trail.splice(i, 1);
            continue;
          }
          ctx.globalAlpha = p.life * 0.7;
          ctx.fillStyle = p.color;
          const size = p.life > 0.5 ? 4 : 2;
          ctx.fillRect(Math.round(p.x), Math.round(p.y), size, size);
        }
        ctx.globalAlpha = 1;
      }

      if (trail.length > 0 && enabled.value) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    }

    function startLoop() {
      if (!rafId && enabled.value && trail.length > 0) {
        rafId = requestAnimationFrame(tick);
      }
    }

    function stopLoop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    function updateMedia(e?: MediaQueryListEvent) {
      enabled.value = e ? e.matches : Boolean(mediaQuery?.matches);
      syncClass(enabled.value);
      if (!enabled.value) {
        visible.value = false;
        trail.length = 0;
        stopLoop();
      }
    }

    watch(enabled, async (isOn) => {
      if (!isOn) return;
      await nextTick();
      resizeCanvas();
    });

    onMounted(() => {
      mediaQuery = window.matchMedia(
        "(pointer: fine) and (min-width: 768px) and (prefers-reduced-motion: no-preference)",
      );
      updateMedia();
      mediaQuery.addEventListener("change", updateMedia);

      window.addEventListener("resize", resizeCanvas);
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      window.addEventListener("blur", onLeave);
    });

    onBeforeUnmount(() => {
      mediaQuery?.removeEventListener("change", updateMedia);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      syncClass(false);
      stopLoop();
    });

    return () => {
      if (!enabled.value) return null;

      return (
        <>
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            class="pixel-canvas pointer-events-none fixed inset-0 z-[90]"
          />
          <div
            aria-hidden="true"
            class="pointer-events-none fixed left-0 top-0 z-[95] transition-opacity duration-150"
            style={{
              transform: `translate3d(${Math.round(posX.value)}px, ${Math.round(posY.value)}px, 0)`,
              opacity: visible.value ? 1 : 0,
            }}
          >
            <svg
              viewBox="0 0 16 16"
              shape-rendering="crispEdges"
              class="pixel-art h-6 w-6 drop-shadow-[1px_1px_0_rgba(0,0,0,0.45)]"
            >
              {mode.value === "pointer" ? (
                <>
                  <rect x="4" y="1" width="2" height="10" fill="#ffd56b" />
                  <rect x="6" y="3" width="2" height="8" fill="#ffd56b" />
                  <rect x="8" y="5" width="2" height="6" fill="#ffd56b" />
                  <rect x="2" y="6" width="2" height="4" fill="#ffd56b" />
                  <rect x="4" y="11" width="6" height="3" fill="#2a282c" />
                </>
              ) : mode.value === "card" ? (
                <>
                  {/* Pixel magnifying glass for project cards */}
                  <rect x="3" y="1" width="6" height="2" fill="#2a282c" />
                  <rect x="1" y="3" width="2" height="6" fill="#2a282c" />
                  <rect x="9" y="3" width="2" height="6" fill="#2a282c" />
                  <rect x="3" y="9" width="6" height="2" fill="#2a282c" />
                  <rect x="3" y="3" width="6" height="6" fill="#bfe9f5" />
                  <rect x="4" y="4" width="2" height="2" fill="#ffffff" />
                  <rect x="9" y="9" width="2" height="2" fill="#c95f3f" />
                  <rect x="11" y="11" width="3" height="3" fill="#c95f3f" />
                </>
              ) : mode.value === "mascot" ? (
                <>
                  <rect x="2" y="3" width="4" height="4" fill="#ff7d8a" />
                  <rect x="8" y="3" width="4" height="4" fill="#ff7d8a" />
                  <rect x="2" y="5" width="10" height="4" fill="#ff7d8a" />
                  <rect x="4" y="9" width="6" height="2" fill="#ff7d8a" />
                  <rect x="6" y="11" width="2" height="2" fill="#ff7d8a" />
                </>
              ) : mode.value === "lighthouse" || (props.isNight && mode.value === "sky") ? (
                <>
                  {/* Pixel lantern / beacon icon */}
                  <rect x="5" y="1" width="4" height="2" fill="#2a282c" />
                  <rect x="4" y="3" width="6" height="2" fill="#c95f3f" />
                  <rect x="4" y="5" width="6" height="6" fill="#ffe680" />
                  <rect x="5" y="6" width="4" height="4" fill="#fff9d6" />
                  <rect x="3" y="11" width="8" height="2" fill="#2a282c" />
                </>
              ) : mode.value === "sky" ? (
                <>
                  <rect x="6" y="1" width="2" height="12" fill="#fff8d6" />
                  <rect x="1" y="6" width="12" height="2" fill="#fff8d6" />
                  <rect x="5" y="5" width="4" height="4" fill="#ffd56b" />
                </>
              ) : (
                <>
                  <rect x="1" y="1" width="2" height="12" fill="#2a282c" />
                  <rect x="3" y="3" width="2" height="8" fill="#fdf8ec" />
                  <rect x="5" y="5" width="2" height="6" fill="#fdf8ec" />
                  <rect x="7" y="7" width="2" height="4" fill="#fdf8ec" />
                  <rect x="9" y="9" width="2" height="2" fill="#c95f3f" />
                </>
              )}
            </svg>
          </div>
        </>
      );
    };
  },
});
