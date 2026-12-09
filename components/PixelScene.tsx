import { defineComponent, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRetroAudio } from "~/composables/useRetroAudio";
import { useSceneInteraction } from "~/composables/useSceneInteraction";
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
  seeker: boolean;
  orbitAngle: number;
  orbitRadius: number;
}

interface Star {
  x: number;
  y: number;
  phase: number;
  size: number;
}

interface Seagull {
  x: number;
  y: number;
  vx: number;
  vy: number;
  flap: number;
  life: number;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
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
    const lighthouseWrapRef = ref<HTMLButtonElement | null>(null);
    const cloudRefs = ref<(HTMLDivElement | null)[]>([]);

    const swayFrame = ref(0);
    const flagFrame = ref(0);
    const pointerGrassX = ref(-1);
    const isSquashing = ref(false);
    const isLighthouseHovered = ref(false);
    const { isHoveringLighthouse, projectTrackOffset } = useSceneInteraction();
    const { playClick } = useRetroAudio();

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
    let flagTimer = 0;
    let lighthouseClickTimer = 0;
    let squashTimer = 0;

    // Cached layout metrics (avoids getBoundingClientRect() inside 60fps loop)
    let stageWidth = 1200;
    let stageHeight = 800;
    let lhBaseLeft = 900;
    let lhBaseTop = 440;
    let lhWidth = 340;
    let lhHeight = 297;

    const fireflies: Firefly[] = [];
    const stars: Star[] = [];
    const seagulls: Seagull[] = [];
    const shootingStars: ShootingStar[] = [];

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
          seeker: i % 5 < 2, // ~40% organically follow/orbit cursor at night
          orbitAngle: Math.random() * Math.PI * 2,
          orbitRadius: 24 + Math.random() * 44,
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

    function measureLayout() {
      const stage = stageRef.value;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      stageWidth = rect.width;
      stageHeight = rect.height;

      if (lighthouseWrapRef.value) {
        const lRect = lighthouseWrapRef.value.getBoundingClientRect();
        const currentParallax = reducedMotion
          ? 0
          : Math.min(props.smoothY * 0.12, 95);
        lhBaseLeft = lRect.left - rect.left;
        lhBaseTop = lRect.top - rect.top + currentParallax;
        lhWidth = lRect.width;
        lhHeight = lRect.height;
      }
    }

    function resizeCanvases() {
      const stage = stageRef.value;
      if (!stage) return;
      measureLayout();
      syncCanvasSize(backCanvasRef.value, stageWidth, stageHeight);
      syncCanvasSize(frontCanvasRef.value, stageWidth, stageHeight);
      seedParticles(stageWidth, stageHeight);
      if (reducedMotion) drawCanvases(0, stageWidth, stageHeight);
    }

    function drawPixelFlare(
      ctx: CanvasRenderingContext2D,
      originX: number,
      originY: number,
      intensity: number,
    ) {
      if (intensity <= 0.18) return;
      const unit = Math.max(2, Math.round(lhWidth / 64));
      const cx = Math.round(originX / unit) * unit;
      const cy = Math.round(originY / unit) * unit;

      ctx.fillStyle = `rgba(255, 249, 214, ${Math.min(0.95, intensity).toFixed(2)})`;
      ctx.fillRect(cx - unit * 3, cy - unit * 2, unit * 6, unit * 4);

      const rayAlpha = Math.min(0.85, intensity * 0.85).toFixed(2);
      ctx.fillStyle = `rgba(255, 246, 184, ${rayAlpha})`;
      ctx.fillRect(cx - Math.floor(unit / 2), cy - unit * 5, unit, unit * 10);
      ctx.fillRect(cx - unit * 6, cy - Math.floor(unit / 2), unit * 12, unit);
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

    function spawnSeagulls(originX: number, originY: number) {
      if (reducedMotion || seagulls.length > 8) return;
      for (let i = 0; i < 3; i++) {
        seagulls.push({
          x: originX + (Math.random() - 0.5) * 20,
          y: originY + (Math.random() - 0.5) * 14,
          vx: -38 - Math.random() * 42,
          vy: -24 - Math.random() * 26,
          flap: Math.random() * Math.PI * 2,
          life: 1,
        });
      }
    }

    function spawnShootingStar(width: number, height: number) {
      if (reducedMotion || shootingStars.length > 2) return;
      shootingStars.push({
        x: width * (0.15 + Math.random() * 0.55),
        y: height * (0.06 + Math.random() * 0.18),
        vx: -210 - Math.random() * 90,
        vy: 85 + Math.random() * 45,
        life: 1,
      });
    }

    function drawCanvases(dt: number, width: number, height: number) {
      const backCtx = backCanvasRef.value?.getContext("2d");
      const frontCtx = frontCanvasRef.value?.getContext("2d");
      if (!backCtx || !frontCtx) return;

      backCtx.imageSmoothingEnabled = false;
      frontCtx.imageSmoothingEnabled = false;
      backCtx.clearRect(0, 0, width, height);
      frontCtx.clearRect(0, 0, width, height);

      // Compute lantern room screen position from cached layout + current parallax
      const currentParallax = reducedMotion
        ? 0
        : Math.min(props.smoothY * 0.12, 95);
      const lanternX = lhBaseLeft + lhWidth * 0.43;
      const lanternY = lhBaseTop - currentParallax + lhHeight * 0.2;

      if (props.isNight) {
        // 1) Crisp twinkling pixel stars on back canvas
        for (const s of stars) {
          if (!reducedMotion) s.phase += dt * 1.4;
          const alpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(s.phase));
          backCtx.fillStyle = `rgba(255, 240, 194, ${alpha.toFixed(2)})`;
          backCtx.fillRect(Math.round(s.x), Math.round(s.y), s.size, s.size);
        }

        // Pixel shooting stars triggered when interacting with lighthouse at night
        for (let i = shootingStars.length - 1; i >= 0; i--) {
          const st = shootingStars[i];
          if (!reducedMotion) {
            st.x += st.vx * dt;
            st.y += st.vy * dt;
            st.life -= dt * 0.95;
          }
          if (st.life <= 0) {
            shootingStars.splice(i, 1);
            continue;
          }
          const sx = Math.round(st.x / 2) * 2;
          const sy = Math.round(st.y / 2) * 2;
          backCtx.fillStyle = `rgba(255, 244, 196, ${Math.min(1, st.life).toFixed(2)})`;
          backCtx.fillRect(sx, sy, 4, 4);
          backCtx.fillStyle = `rgba(255, 224, 130, ${(st.life * 0.55).toFixed(2)})`;
          backCtx.fillRect(sx + 6, sy - 2, 4, 2);
          backCtx.fillRect(sx + 12, sy - 4, 4, 2);
        }

        // 2) 360-degree rotating beacon, or cursor-locked tracking when activated
        let cosA = 0;
        let sinA = 0;
        let flare = 0;
        if (isHoveringLighthouse.value && pointerActive && !reducedMotion) {
          const dx = pointerX - lanternX;
          const dy = pointerY - lanternY;
          const dist = Math.max(1, Math.hypot(dx, dy));
          cosA = dx / dist;
          sinA = Math.max(0.25, Math.min(1, 0.5 + (dy / dist) * 0.5));
          flare = 0.92;
        } else {
          if (!reducedMotion) {
            beamAngle = (beamAngle + dt * 0.72) % (Math.PI * 2);
          }
          cosA = Math.cos(beamAngle);
          sinA = Math.sin(beamAngle);
          const forwardFocus = Math.max(0, sinA) * (1 - Math.abs(cosA) * 0.65);
          flare = Math.pow(forwardFocus, 1.5);
        }

        if (sinA < 0) {
          // Pointing behind the tower -> draw dimmed on back canvas
          drawPixelBeam(backCtx, lanternX, lanternY, cosA, sinA, width, false);
        } else {
          // Pointing sideways or forward -> draw on front canvas + pixel starburst flare
          drawPixelBeam(frontCtx, lanternX, lanternY, cosA, sinA, width, true);
          drawPixelFlare(frontCtx, lanternX, lanternY, flare);
        }

        // 3) Organic pixel fireflies on front canvas (~40% steer & orbit around cursor)
        for (const f of fireflies) {
          if (!reducedMotion) {
            f.phase += dt * 2.2;
            if (f.seeker && pointerActive) {
              f.orbitAngle += dt * 1.9;
              const targetX = pointerX + Math.cos(f.orbitAngle) * f.orbitRadius;
              const targetY = pointerY + Math.sin(f.orbitAngle) * (f.orbitRadius * 0.68);
              f.vx += (targetX - f.x) * 3.4 * dt;
              f.vy += (targetY - f.y) * 3.4 * dt;
              f.vx *= 0.94;
              f.vy *= 0.94;
            } else {
              f.vx += Math.sin(f.phase * 0.7) * 6 * dt;
              f.vy += Math.cos(f.phase * 0.9) * 4 * dt;
              f.vx = Math.max(-24, Math.min(24, f.vx));
              f.vy = Math.max(-18, Math.min(18, f.vy));
            }
            f.x += f.vx * dt;
            f.y += f.vy * dt;

            if (f.x < -10) f.x = width + 10;
            if (f.x > width + 10) f.x = -10;
            if (!f.seeker || !pointerActive) {
              if (f.y < height * 0.52) f.y = height * 0.94;
              if (f.y > height * 0.97) f.y = height * 0.54;
            }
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

        // Day mode: crisp pixel seagulls flying out when hovering lighthouse
        for (let i = seagulls.length - 1; i >= 0; i--) {
          const g = seagulls[i];
          if (!reducedMotion) {
            g.x += g.vx * dt;
            g.y += g.vy * dt;
            g.vy += 4 * dt;
            g.flap += dt * 10;
            g.life -= dt * 0.38;
          }
          if (g.life <= 0 || g.x < -24 || g.y < -24) {
            seagulls.splice(i, 1);
            continue;
          }
          const gx = Math.round(g.x / 2) * 2;
          const gy = Math.round(g.y / 2) * 2;
          const wingUp = Math.sin(g.flap) > 0;
          frontCtx.fillStyle = `rgba(253, 248, 236, ${Math.min(1, g.life * 1.5).toFixed(2)})`;
          frontCtx.fillRect(gx + 2, gy + 2, 4, 2);
          frontCtx.fillRect(gx, wingUp ? gy : gy + 4, 2, 2);
          frontCtx.fillRect(gx + 6, wingUp ? gy : gy + 4, 2, 2);
        }
      }
    }

    function tick(now: number) {
      if (!lastTime) lastTime = now;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Discrete stepped pixel grass sway & faster flag flutter on hover
      swayTimer += dt;
      if (swayTimer > 0.55) {
        swayTimer = 0;
        swayFrame.value = (swayFrame.value + 1) % 3;
      }

      flagTimer += dt;
      const flagInterval = isHoveringLighthouse.value ? 0.12 : 0.36;
      if (flagTimer > flagInterval) {
        flagTimer = 0;
        flagFrame.value = (flagFrame.value + 1) % 2;
      }

      if (stageWidth > 0 && stageHeight > 0) {
        for (let i = 0; i < clouds.length; i++) {
          const c = clouds[i];
          const el = cloudRefs.value[i];
          if (!el) continue;

          if (!reducedMotion) {
            c.driftX += c.speed * dt * 12;
            if (c.driftX > stageWidth + c.width) {
              c.driftX = -((c.baseX / 100) * stageWidth + c.width);
            }
          }

          const cx = (c.baseX / 100) * stageWidth + c.driftX + c.width * 0.5;
          const cy = (c.baseY / 100) * stageHeight + 24;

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
          const trackParallaxX = reducedMotion
            ? 0
            : projectTrackOffset.value * (c.depth * 0.28);
          el.style.transform = `translate3d(${(c.driftX + c.offsetX - trackParallaxX).toFixed(1)}px, ${(c.offsetY - parallaxY).toFixed(1)}px, 0)`;
        }

        drawCanvases(dt, stageWidth, stageHeight);
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(tick);
      }
    }

    function activateLighthouse() {
      playClick(680);
      const currentParallax = reducedMotion
        ? 0
        : Math.min(props.smoothY * 0.12, 95);

      if (props.isNight) {
        isHoveringLighthouse.value = !isHoveringLighthouse.value;
        if (isHoveringLighthouse.value) {
          spawnShootingStar(stageWidth, stageHeight);
        }
      } else {
        isHoveringLighthouse.value = true;
        isSquashing.value = true;
        window.clearTimeout(squashTimer);
        squashTimer = window.setTimeout(() => {
          isSquashing.value = false;
        }, 240);

        window.clearTimeout(lighthouseClickTimer);
        lighthouseClickTimer = window.setTimeout(() => {
          isHoveringLighthouse.value = false;
        }, 2400);

        spawnSeagulls(
          lhBaseLeft + lhWidth * 0.43,
          lhBaseTop - currentParallax + lhHeight * 0.16,
        );
      }
    }

    function isPointInLighthouse(px: number, py: number): boolean {
      const currentParallax = reducedMotion
        ? 0
        : Math.min(props.smoothY * 0.12, 95);
      const top = lhBaseTop - currentParallax;
      return (
        px >= lhBaseLeft &&
        px <= lhBaseLeft + lhWidth &&
        py >= top &&
        py <= top + lhHeight
      );
    }

    function onPointerMove(e: PointerEvent) {
      pointerX = e.clientX;
      pointerY = e.clientY;
      pointerActive =
        pointerX >= 0 &&
        pointerX <= stageWidth &&
        pointerY >= 0 &&
        pointerY <= stageHeight;

      const overUi =
        e.target instanceof Element &&
        Boolean(e.target.closest(".pixel-box, a, button, [role='button']")) &&
        e.target !== lighthouseWrapRef.value &&
        !lighthouseWrapRef.value?.contains(e.target);

      isLighthouseHovered.value =
        pointerActive && !overUi && isPointInLighthouse(pointerX, pointerY);

      if (pointerActive && pointerY > stageHeight * 0.72) {
        pointerGrassX.value = Math.round((pointerX / Math.max(1, stageWidth)) * 320);
      } else {
        pointerGrassX.value = -1;
      }
    }

    function onPointerDown(e: PointerEvent) {
      const cx = e.clientX;
      const cy = e.clientY;

      const clickedOwnButton =
        e.target instanceof Element &&
        (e.target === lighthouseWrapRef.value ||
          Boolean(lighthouseWrapRef.value?.contains(e.target)));
      if (clickedOwnButton) return; // Handled by button onClick

      const overUi =
        e.target instanceof Element &&
        Boolean(e.target.closest(".pixel-box, a, button, [role='button']"));
      if (overUi) return;

      if (isPointInLighthouse(cx, cy)) {
        pointerX = cx;
        pointerY = cy;
        pointerActive = true;
        activateLighthouse();
        return;
      }

      if (!props.isNight || reducedMotion) return;
      for (const f of fireflies) {
        const dx = f.x - cx;
        const dy = f.y - cy;
        const dist = Math.max(12, Math.hypot(dx, dy));
        if (dist < 180) {
          const burst = ((180 - dist) / 180) * 140;
          f.vx += (dx / dist) * burst;
          f.vy += (dy / dist) * burst;
        }
      }
    }

    function onPointerLeave() {
      pointerActive = false;
      pointerGrassX.value = -1;
      isLighthouseHovered.value = false;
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
      window.addEventListener("pointerdown", onPointerDown, { passive: true });
      window.addEventListener("pointerleave", onPointerLeave);

      if (!reducedMotion) {
        rafId = requestAnimationFrame(tick);
      }
    });

    watch(
      () => props.isNight,
      () => {
        window.clearTimeout(lighthouseClickTimer);
        window.clearTimeout(squashTimer);
        isHoveringLighthouse.value = false;
        isSquashing.value = false;
        if (reducedMotion && stageWidth > 0 && stageHeight > 0) {
          drawCanvases(0, stageWidth, stageHeight);
        }
      },
    );

    onBeforeUnmount(() => {
      ro?.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerleave", onPointerLeave);
      window.clearTimeout(lighthouseClickTimer);
      window.clearTimeout(squashTimer);
      isHoveringLighthouse.value = false;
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
        >
          {/* Layer 0: Warm Day / Purplish Night Sky */}
          <div class="sky-backdrop absolute inset-0" aria-hidden="true" />

          {/* Back Canvas: Twinkling Stars + Back-facing Lighthouse Beam */}
          <canvas
            ref={backCanvasRef}
            aria-hidden="true"
            class="pixel-canvas absolute inset-0 h-full w-full"
          />

          {/* Celestial Sun / Crescent Moon */}
          <div
            aria-hidden="true"
            class="absolute right-[18%] top-[12%] h-14 w-14 sm:h-16 sm:w-16"
            style={{
              transform: `translate3d(${(-Math.min(projectTrackOffset.value * 0.03, 45)).toFixed(1)}px, ${(-Math.min(props.smoothY * 0.05, 42)).toFixed(1)}px, 0)`,
            }}
          >
            <PixelCelestialSprite isNight={props.isNight} />
          </div>

          {/* Layer 1: Interactive Spring-Physics Pixel Clouds */}
          <div class="absolute inset-0" aria-hidden="true">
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
            aria-hidden="true"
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

          {/* Layer 3: Interactive Accessible Pixel Lighthouse + Cottage */}
          <button
            ref={lighthouseWrapRef}
            type="button"
            data-cursor="lighthouse"
            aria-pressed={props.isNight ? isHoveringLighthouse.value : undefined}
            aria-label={
              props.isNight
                ? isHoveringLighthouse.value
                  ? "Lepaskan kunci sorot lampu mercusuar"
                  : "Kunci sorot lampu mercusuar agar mengikuti kursor"
                : "Klik mercusuar untuk memanggil burung camar piksel"
            }
            onClick={activateLighthouse}
            onFocus={() => {
              isLighthouseHovered.value = true;
            }}
            onBlur={() => {
              isLighthouseHovered.value = false;
            }}
            onMouseenter={() => {
              isLighthouseHovered.value = true;
            }}
            onMouseleave={() => {
              isLighthouseHovered.value = false;
            }}
            class="pointer-events-auto group absolute bottom-[8%] right-[2%] w-[260px] border-0 bg-transparent p-0 text-left transition-transform duration-150 focus-visible:outline-2 sm:right-[6%] sm:w-[340px] lg:right-[9%] lg:w-[410px]"
            style={{
              transform: `translate3d(0, ${(-parallaxLighthouse).toFixed(1)}px, 0)${
                !props.isNight && isSquashing.value
                  ? " scale(1.04, 0.96)"
                  : ""
              }`,
            }}
          >
            {/* Subtle discoverability hint on hover / focus / active lock */}
            {(isLighthouseHovered.value || (props.isNight && isHoveringLighthouse.value)) && (
              <span
                aria-hidden="true"
                class="pointer-events-none absolute left-[24%] top-[6%] z-10 border-2 border-[var(--border-pixel)] bg-[var(--surface)] px-2 py-0.5 font-pixel text-[10px] font-bold text-[var(--ink)] shadow-[2px_2px_0_0_var(--shadow-pixel)]"
              >
                {props.isNight
                  ? isHoveringLighthouse.value
                    ? "✦ Sorot Terkunci"
                    : "✦ Kunci Sorot"
                  : "✦ Panggil Camar"}
              </span>
            )}
            <div class="aspect-[128/112] w-full">
              <PixelLighthouseSprite
                isNight={props.isNight}
                isHovered={isHoveringLighthouse.value || isLighthouseHovered.value}
                flagFrame={flagFrame.value}
              />
            </div>
          </button>

          {/* Layer 4: Foreground Meadow with Swaying Grass Blades */}
          <div
            aria-hidden="true"
            class="pointer-events-none absolute inset-x-0 -bottom-6 h-[18vh] min-h-[115px]"
            style={{
              transform: `translate3d(0, ${(-parallaxHillNear).toFixed(1)}px, 0)`,
            }}
          >
            <PixelGrassStrip
              isNight={props.isNight}
              swayFrame={swayFrame.value}
              pointerGrassX={pointerGrassX.value}
            />
          </div>

          {/* Layer 5: Front Canvas (360-deg Searchlight Beam + Starburst Flare + Organic Fireflies) */}
          <canvas
            ref={frontCanvasRef}
            aria-hidden="true"
            class="pixel-canvas pointer-events-none absolute inset-0 h-full w-full"
          />
        </div>
      );
    };
  },
});
