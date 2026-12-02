import { onBeforeUnmount, onMounted, ref } from "vue";

/**
 * Provides heavy-inertia linear-interpolated (lerp = 0.06) scroll telemetry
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
  let scrollIdleTimer = 0;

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
    }
  }

  function updateProgress(y: number) {
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    progress.value = Math.min(100, Math.max(0, (y / maxScroll) * 100));
  }

  function tick() {
    const diff = targetY - currentY;
    // Heavy inertia lerp (0.06) for smooth, weighted cinematic motion
    currentY += diff * 0.06;
    if (Math.abs(diff) < 0.05) {
      currentY = targetY;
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

    if (!reducedMotion.value) {
      rafId = requestAnimationFrame(tick);
    }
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
