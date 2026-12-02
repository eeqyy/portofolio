import { defineComponent, onBeforeUnmount, onMounted, ref, watch } from "vue";
import {
  PixelCelestialSprite,
  PixelCloudSprite,
  PixelGrassStrip,
  PixelLighthouseSprite,
} from "./PixelArtAssets";

interface CloudState {
  id: number;
  baseX: number;
  baseY: number;
  width: number;
  speed: number;
  depth: number;
  variant: number;
  driftX: number;
  offsetX: number;
  offsetY: number;
  vx: number;
  vy: number;
}

interface Firefly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  size: number;
}

interface Star {
  x: number;
  y: number;
  phase: number;
  size: number;
}

export default defineComponent({
  name: "PixelScene",
  props: {
    isNight: { type: Boolean, required: true },
    smoothY: { type: Number, default: 0 },
  },
  setup(props) {
    const stageRef = ref<HTMLElement | null>(null);
    const backCanvasRef = ref<HTMLCanvasElement | null>(null);
    const frontCanvasRef = ref<HTMLCanvasElement | null>(null);
    const lighthouseWrapRef = ref<HTMLDivElement | null>(null);
    const cloudRefs = ref<(HTMLDivElement | null)[]>([]);

    const flareIntensity = ref(0);
    const swayFrame = ref(0);

    const clouds: CloudState[] = [
      { id: 0, baseX: 8, baseY: 13, width: 132, speed: 0.42, depth: 0.14, variant: 0, driftX: 0, offsetX: 0, offsetY: 0, vx: 0, vy: 0 },
      { id: 1, baseX: 36, baseY: 9, width: 108, speed: 0.3, depth: 0.1, variant: 1, driftX: 0, offsetX: 0, offsetY: 0, vx: 0, vy: 0 },
      { id: 2, baseX: 64, baseY: 18, width: 146, speed: 0.5, depth: 0.2, variant: 0, driftX: 0, offsetX: 0, offsetY: 0, vx: 0, vy: 0 },
      { id: 3, baseX: 83, baseY: 11, width: 100, speed: 0.36, depth: 0.16, variant: 2, driftX: 0, offsetX: 0, offsetY: 0, vx: 0, vy: 0 },
      { id: 4, baseX: 20, baseY: 27, width: 92, speed: 0.28, depth: 0.24, variant: 2, driftX: 0, offsetX: 0, offsetY: 0, vx: 0, vy: 0 },
    ];

    let pointerX = -9999;
    let pointerY = -9999;
    let pointerActive = false;
    let rafId = 0;
    let lastTime = 0;
    let reducedMotion = false;
    let beamAngle = 0.4; // radians: 360° searchlight rotation
    let swayTimer = 0;

    const fireflies: Firefly[] = [];
    const stars: Star[] = [];

    function seedParticles(width: number, height: number) {
      fireflies.length = 0;
      stars.length = 0;

      const flyCount = width < 640 ? 20 : 32;
      for (let i = 0; i < flyCount; i++) {
        fireflies.push({
          x: Math.random() * width,
          y: height * (0.54 + Math.random() * 0.42),
          vx: (Math.random() - 0.5) * 18,
          vy: (Math.random() - 0.5) * 11,
          phase: Math.random() * Math.PI * 2,
          size: Math.random() > 0.5 ? 4 : 3,
        });
      }

      const starCount = width < 640 ? 30 : 54;
      for (let i = 0; i < starCount; i++) {
        stars.push({
          x: Math.random() * width,
          y: height * (0.04 + Math.random() * 0.52),
          phase: Math.random() * Math.PI * 2,
          size: Math.random() > 0.7 ? 3 : 2,
        });
      }
    }

    function syncCanvasSize(canvas: HTMLCanvasElement | null, width: number, height: number) {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.imageSmoothingEnabled = false;
      }
    }

    function resizeCanvases() {
      const stage = stageRef.value;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      syncCanvasSize(backCanvasRef.value, rect.width, rect.height);
      syncCanvasSize(frontCanvasRef.value, rect.width, rect.height);
      seedParticles(rect.width, rect.height);
      if (reducedMotion) drawCanvases(0, rect.width, rect.height);
    }

    /**
     * Draws stepped pixel-grid light cone for genuine 2.5D 360-degree rotation.
     */
    function drawPixelBeam(
      ctx: CanvasRenderingContext2D,
      originX: number,
      originY: number,
      cosA: number,
      sinA: number,
      stageWidth: number,
      isFront: boolean,
    ) {
      const dir = cosA >= 0 ? 1 : -1;
      const absCos = Math.abs(cosA);

      // Sideways: stretches wide left/right; Forward/Back: narrows into flare
      const maxLen = Math.min(stageWidth * 0.62, 640);
      const beamLen = 36 + maxLen * absCos;
      const startSpread = 5;
      // Wider vertical bloom when pointing toward viewer (sinA > 0)
      const endSpread = isFront
        ? 44 + 34 * (1 - absCos) * Math.max(0, sinA)
        : 34;

      const baseAlpha = isFront
        ? 0.28 + 0.14 * absCos
        : 0.08 + 0.08 * absCos;

      const step = 4; // Crisp 4px stepped pixel bands
      for (let dist = 6; dist < beamLen; dist += step) {
        const t = dist / beamLen;
        const halfH = startSpread + (endSpread - startSpread) * t;
        const falloff = (1 - t) * (1 - t * 0.35);
        const alpha = baseAlpha * falloff;
        if (alpha < 0.012) continue;

        const px = Math.round((originX + dir * dist) / step) * step;
        const pyTop = Math.round((originY - halfH + t * 14) / step) * step;
        const pyH = Math.max(step, Math.round((halfH * 2) / step) * step);

        ctx.fillStyle = `rgba(255, 228, 132, ${alpha.toFixed(3)})`;
        ctx.fillRect(px, pyTop, step, pyH);
      }
    }

    function drawCanvases(dt: number, width: number, height: number) {
      const backCtx = backCanvasRef.value?.getContext("2d");
      const frontCtx = frontCanvasRef.value?.getContext("2d");
      if (!backCtx || !frontCtx) return;

      backCtx.imageSmoothingEnabled = false;
      frontCtx.imageSmoothingEnabled = false;
      backCtx.clearRect(0, 0, width, height);
      frontCtx.clearRect(0, 0, width, height);

      // Compute exact lantern room screen position from lighthouse wrapper
      let lanternX = width * 0.8;
      let lanternY = height * 0.6;
      if (lighthouseWrapRef.value && stageRef.value) {
        const lRect = lighthouseWrapRef.value.getBoundingClientRect();
        const sRect = stageRef.value.getBoundingClientRect();
        // Lantern room sits at x ~ 43% (55/128), y ~ 20% (22.5/112)
        lanternX = lRect.left - sRect.left + lRect.width * 0.43;
        lanternY = lRect.top - sRect.top + lRect.height * 0.2;
      }

      if (props.isNight) {
        // 1) Crisp twinkling pixel stars on back canvas
        for (const s of stars) {
          if (!reducedMotion) s.phase += dt * 1.4;
          const alpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(s.phase));
          backCtx.fillStyle = `rgba(255, 240, 194, ${alpha.toFixed(2)})`;
          backCtx.fillRect(Math.round(s.x), Math.round(s.y), s.size, s.size);
        }

        // 2) 360-degree rotating beacon via Math.sin & Math.cos
        if (!reducedMotion) {
          beamAngle = (beamAngle + dt * 0.72) % (Math.PI * 2);
        }
        const cosA = Math.cos(beamAngle);
        const sinA = Math.sin(beamAngle);

        // Bright forward flare when beam sweeps across the viewer (sinA > 0 & |cosA| small)
        const forwardFocus = Math.max(0, sinA) * (1 - Math.abs(cosA) * 0.65);
        flareIntensity.value = Number(Math.pow(forwardFocus, 1.5).toFixed(2));

        if (sinA < 0) {
          // Pointing behind the tower -> draw dimmed on back canvas
          drawPixelBeam(backCtx, lanternX, lanternY, cosA, sinA, width, false);
        } else {
          // Pointing sideways or forward -> draw on front canvas
          drawPixelBeam(frontCtx, lanternX, lanternY, cosA, sinA, width, true);
        }

        // 3) Organic pixel fireflies on front canvas
        for (const f of fireflies) {
          if (!reducedMotion) {
            f.phase += dt * 2.2;
            f.vx += Math.sin(f.phase * 0.7) * 6 * dt;
            f.vy += Math.cos(f.phase * 0.9) * 4 * dt;
            f.vx = Math.max(-20, Math.min(20, f.vx));
            f.vy = Math.max(-14, Math.min(14, f.vy));
            f.x += f.vx * dt;
            f.y += f.vy * dt;

            if (f.x < -10) f.x = width + 10;
            if (f.x > width + 10) f.x = -10;
            if (f.y < height * 0.52) f.y = height * 0.94;
            if (f.y > height * 0.97) f.y = height * 0.54;
          }

          const pulse = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(f.phase));
          const px = Math.round(f.x);
          const py = Math.round(f.y);

          frontCtx.fillStyle = `rgba(255, 198, 92, ${(pulse * 0.26).toFixed(2)})`;
          frontCtx.fillRect(px - f.size, py - f.size, f.size * 3, f.size * 3);
          frontCtx.fillStyle = `rgba(255, 236, 150, ${pulse.toFixed(2)})`;
          frontCtx.fillRect(px, py, f.size, f.size);
        }
      } else {
        flareIntensity.value = 0;
        // Day mode: gentle warm sunlit pollen motes
        for (let i = 0; i < Math.min(14, fireflies.length); i++) {
          const f = fireflies[i];
          if (!reducedMotion) {
            f.phase += dt * 1.1;
            f.x += (10 + f.size * 2) * dt;
            f.y += Math.sin(f.phase) * 7 * dt;
            if (f.x > width + 12) f.x = -12;
          }
          const alpha = 0.18 + 0.22 * (0.5 + 0.5 * Math.sin(f.phase));
          frontCtx.fillStyle = `rgba(255, 248, 224, ${alpha.toFixed(2)})`;
          frontCtx.fillRect(Math.round(f.x), Math.round(f.y), 2, 2);
        }
      }
    }

    function tick(now: number) {
      if (!lastTime) lastTime = now;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Discrete stepped pixel grass sway
      swayTimer += dt;
      if (swayTimer > 0.55) {
        swayTimer = 0;
        swayFrame.value = (swayFrame.value + 1) % 3;
      }

      const stage = stageRef.value;
      if (stage) {
        const rect = stage.getBoundingClientRect();

        for (let i = 0; i < clouds.length; i++) {
          const c = clouds[i];
          const el = cloudRefs.value[i];
          if (!el) continue;

          if (!reducedMotion) {
            c.driftX += c.speed * dt * 12;
            if (c.driftX > rect.width + c.width) {
              c.driftX = -((c.baseX / 100) * rect.width + c.width);
            }
          }

          const cx = (c.baseX / 100) * rect.width + c.driftX + c.width * 0.5;
          const cy = (c.baseY / 100) * rect.height + 24;

          if (pointerActive && !reducedMotion) {
            const dx = cx + c.offsetX - pointerX;
            const dy = cy + c.offsetY - pointerY;
            const dist = Math.hypot(dx, dy);
            const radius = 155;
            if (dist < radius && dist > 0.01) {
              const force = ((radius - dist) / radius) * 540;
              c.vx += (dx / dist) * force * dt;
              c.vy += (dy / dist) * force * 0.65 * dt;
            }
          }

          const stiffness = 14;
          const damping = 5.2;
          c.vx += (-c.offsetX * stiffness - c.vx * damping) * dt;
          c.vy += (-c.offsetY * stiffness - c.vy * damping) * dt;
          c.offsetX += c.vx * dt;
          c.offsetY += c.vy * dt;

          const parallaxY = props.smoothY * c.depth;
          el.style.transform = `translate3d(${(c.driftX + c.offsetX).toFixed(1)}px, ${(c.offsetY - parallaxY).toFixed(1)}px, 0)`;
        }

        drawCanvases(dt, rect.width, rect.height);
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(tick);
      }
    }

    function onPointerMove(e: PointerEvent) {
      const stage = stageRef.value;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
      pointerActive =
        pointerX >= 0 &&
        pointerX <= rect.width &&
        pointerY >= 0 &&
        pointerY <= rect.height;
    }

    function onPointerLeave() {
      pointerActive = false;
    }

    let ro: ResizeObserver | null = null;

    onMounted(() => {
      reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      resizeCanvases();
      if ("ResizeObserver" in window && stageRef.value) {
        ro = new ResizeObserver(() => resizeCanvases());
        ro.observe(stageRef.value);
      }

      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerleave", onPointerLeave);

      if (!reducedMotion) {
        rafId = requestAnimationFrame(tick);
      }
    });

    watch(
      () => props.isNight,
      () => {
        if (reducedMotion && stageRef.value) {
          const rect = stageRef.value.getBoundingClientRect();
          drawCanvases(0, rect.width, rect.height);
        }
      },
    );

    onBeforeUnmount(() => {
      ro?.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      if (rafId) cancelAnimationFrame(rafId);
    });

    return () => {
      const parallaxLighthouse = reducedMotion
        ? 0
        : Math.min(props.smoothY * 0.12, 95);
      const parallaxHillFar = reducedMotion
        ? 0
        : Math.min(props.smoothY * 0.07, 55);
      const parallaxHillNear = reducedMotion
        ? 0
        : Math.min(props.smoothY * 0.17, 115);

      return (
        <div
          ref={stageRef}
          class="pointer-events-none fixed inset-0 z-0 overflow-hidden"
          aria-hidden="true"
        >
          {/* Layer 0: Warm Day / Purplish Night Sky */}
          <div class="sky-backdrop absolute inset-0" />

          {/* Back Canvas: Twinkling Stars + Back-facing Lighthouse Beam */}
          <canvas
            ref={backCanvasRef}
            class="pixel-canvas absolute inset-0 h-full w-full"
          />

          {/* Celestial Sun / Crescent Moon */}
          <div
            class="absolute right-[18%] top-[12%] h-14 w-14 sm:h-16 sm:w-16"
            style={{
              transform: `translate3d(0, ${(-Math.min(props.smoothY * 0.05, 42)).toFixed(1)}px, 0)`,
            }}
          >
            <PixelCelestialSprite isNight={props.isNight} />
          </div>

          {/* Layer 1: Interactive Spring-Physics Pixel Clouds */}
          <div class="absolute inset-0">
            {clouds.map((cloud, idx) => (
              <div
                key={cloud.id}
                ref={(el) => {
                  cloudRefs.value[idx] = el as HTMLDivElement | null;
                }}
                class="absolute will-change-transform"
                style={{
                  left: `${cloud.baseX}%`,
                  top: `${cloud.baseY}%`,
                  width: `${cloud.width}px`,
                  height: `${Math.round(cloud.width * 0.4)}px`,
                  opacity: props.isNight ? 0.8 : 0.95,
                }}
              >
                <PixelCloudSprite variant={cloud.variant} isNight={props.isNight} />
              </div>
            ))}
          </div>

          {/* Layer 2: Calm Pixel Sea & Far Rolling Hill */}
          <div
            class="absolute inset-x-0 bottom-0 h-[34vh] min-h-[210px]"
            style={{
              transform: `translate3d(0, ${(-parallaxHillFar).toFixed(1)}px, 0)`,
            }}
          >
            <div
              class="absolute inset-x-0 bottom-[52%] h-14 transition-colors duration-700"
              style={{
                backgroundColor: props.isNight ? "#1a2842" : "#78aec0",
              }}
            />
            <div
              class="absolute left-[14%] bottom-[57%] h-1 w-16 transition-colors duration-700"
              style={{
                backgroundColor: props.isNight
                  ? "rgba(255, 224, 130, 0.4)"
                  : "rgba(255, 250, 224, 0.7)",
              }}
            />
            <div
              class="absolute left-[26%] bottom-[54%] h-1 w-10 transition-colors duration-700"
              style={{
                backgroundColor: props.isNight
                  ? "rgba(255, 224, 130, 0.25)"
                  : "rgba(255, 250, 224, 0.55)",
              }}
            />
            <svg
              viewBox="0 0 320 60"
              preserveAspectRatio="none"
              class="pixel-art absolute inset-x-0 bottom-0 h-[78%] w-full"
              shape-rendering="crispEdges"
            >
              <path
                d="M0 32 H44 V26 H92 V22 H148 V28 H208 V16 H256 V10 H304 V20 H320 V60 H0 Z"
                fill="var(--hill-far)"
              />
            </svg>
          </div>

          {/* Layer 3: Crisp Pixel Lighthouse + Cottage */}
          <div
            ref={lighthouseWrapRef}
            class="absolute bottom-[8%] right-[2%] w-[260px] sm:right-[6%] sm:w-[340px] lg:right-[9%] lg:w-[410px]"
            style={{
              transform: `translate3d(0, ${(-parallaxLighthouse).toFixed(1)}px, 0)`,
            }}
          >
            <div class="aspect-[128/112] w-full">
              <PixelLighthouseSprite
                isNight={props.isNight}
                flareIntensity={flareIntensity.value}
              />
            </div>
          </div>

          {/* Layer 4: Foreground Meadow with Swaying Grass Blades */}
          <div
            class="absolute inset-x-0 -bottom-6 h-[18vh] min-h-[115px]"
            style={{
              transform: `translate3d(0, ${(-parallaxHillNear).toFixed(1)}px, 0)`,
            }}
          >
            <PixelGrassStrip
              isNight={props.isNight}
              swayFrame={swayFrame.value}
            />
          </div>

          {/* Layer 5: Front Canvas (360-deg Searchlight Beam + Organic Fireflies) */}
          <canvas
            ref={frontCanvasRef}
            class="pixel-canvas absolute inset-0 h-full w-full"
          />
        </div>
      );
    };
  },
});
