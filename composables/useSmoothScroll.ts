import { onBeforeUnmount, onMounted, ref } from "vue";

/**
 * Provides frame-rate-independent heavy-inertia linear-interpolated scroll telemetry
 * driven by `requestAnimationFrame` for deep, tactile cinematic scroll pacing.
 */
export function useSmoothScroll() {
  const smoothY = ref(0);
  const velocity = ref(0);
  const progress = ref(0); // 0..100
  const isScrolling = ref(false);
  const reducedMotion = ref(false);

  let targetY = 0;
  let currentY = 0;
  let rafId = 0;
  let lastTime = 0;
  let scrollIdleTimer = 0;

  function updateProgress(y: number) {
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    progress.value = Math.min(100, Math.max(0, (y / maxScroll) * 100));
  }

  function startLoop() {
    if (!rafId && !reducedMotion.value) {
      lastTime = 0;
      rafId = requestAnimationFrame(tick);
    }
  }

  function onNativeScroll() {
    targetY = window.scrollY || 0;
    isScrolling.value = true;
    window.clearTimeout(scrollIdleTimer);
    scrollIdleTimer = window.setTimeout(() => {
      isScrolling.value = false;
    }, 180);

    if (reducedMotion.value) {
      currentY = targetY;
      smoothY.value = currentY;
      velocity.value = 0;
      updateProgress(currentY);
    } else {
      startLoop();
    }
  }

  function tick(now: number) {
    if (!lastTime) lastTime = now;
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    const diff = targetY - currentY;
    // Frame-rate-independent lerp (~0.16 per 60Hz frame: smooth yet snappy)
    const factor = 1 - Math.pow(1 - 0.16, dt * 60);
    currentY += diff * factor;

    if (Math.abs(diff) < 0.15) {
      currentY = targetY;
      velocity.value = 0;
      smoothY.value = currentY;
      updateProgress(currentY);
      rafId = 0;
      return;
    }

    velocity.value = diff;
    smoothY.value = currentY;
    updateProgress(currentY);

    rafId = requestAnimationFrame(tick);
  }

  onMounted(() => {
    reducedMotion.value = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    targetY = window.scrollY || 0;
    currentY = targetY;
    smoothY.value = currentY;
    updateProgress(currentY);

    window.addEventListener("scroll", onNativeScroll, { passive: true });
    window.addEventListener("resize", onNativeScroll, { passive: true });
  });

  onBeforeUnmount(() => {
    window.removeEventListener("scroll", onNativeScroll);
    window.removeEventListener("resize", onNativeScroll);
    window.clearTimeout(scrollIdleTimer);
    if (rafId) cancelAnimationFrame(rafId);
  });

  return {
    smoothY,
    velocity,
    progress,
    isScrolling,
    reducedMotion,
  };
}
