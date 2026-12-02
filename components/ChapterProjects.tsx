import {
  computed,
  defineComponent,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from "vue";
import { useRetroAudio } from "~/composables/useRetroAudio";
import { useSceneInteraction } from "~/composables/useSceneInteraction";
import { PROJECTS } from "~/data/portfolio";

export default defineComponent({
  name: "ChapterProjects",
  props: {
    smoothY: { type: Number, default: 0 },
    velocity: { type: Number, default: 0 },
    reducedMotion: { type: Boolean, default: false },
  },
  setup(props) {
    const sectionRef = ref<HTMLElement | null>(null);
    const viewportRef = ref<HTMLDivElement | null>(null);
    const trackRef = ref<HTMLDivElement | null>(null);
    const cardRefs = ref<(HTMLElement | null)[]>([]);

    const viewportWidth = ref(1200);
    const cardWidth = ref(500);
    const maxShift = ref(0);
    const cardCenters = ref<number[]>([]);
    const isDesktop = ref(false);

    const { playClick } = useRetroAudio();
    const { projectTrackOffset, activeProjectIndex } = useSceneInteraction();

    let ro: ResizeObserver | null = null;
    let mq: MediaQueryList | null = null;

    function measure() {
      if (!import.meta.client) return;
      viewportWidth.value = window.innerWidth;
      cardWidth.value = Math.min(Math.round(viewportWidth.value * 0.72), 500);

      if (!viewportRef.value || !trackRef.value) return;
      const vw = viewportRef.value.clientWidth;
      const tw = trackRef.value.scrollWidth;
      maxShift.value = Math.max(0, tw - vw);

      cardCenters.value = cardRefs.value.map((el) =>
        el ? el.offsetLeft + el.offsetWidth / 2 : 0,
      );
    }

    async function syncDesktop(e?: MediaQueryListEvent) {
      isDesktop.value = e ? e.matches : Boolean(mq?.matches);
      await nextTick();
      measure();
    }

    onMounted(() => {
      mq = window.matchMedia("(min-width: 768px)");
      void syncDesktop();
      mq.addEventListener("change", syncDesktop);

      if ("ResizeObserver" in window && trackRef.value && viewportRef.value) {
        ro = new ResizeObserver(() => measure());
        ro.observe(trackRef.value);
        ro.observe(viewportRef.value);
      }
      window.addEventListener("resize", measure, { passive: true });
    });

    onBeforeUnmount(() => {
      mq?.removeEventListener("change", syncDesktop);
      window.removeEventListener("resize", measure);
      ro?.disconnect();
    });

    const useHorizontal = computed(
      () => isDesktop.value && !props.reducedMotion,
    );

    const trackPaddingX = computed(() =>
      Math.max(24, Math.round((viewportWidth.value - cardWidth.value) / 2)),
    );

    // 0..1 progress across the sticky horizontal track
    const trackProgress = computed(() => {
      if (!useHorizontal.value || !sectionRef.value) return 0;
      const el = sectionRef.value;
      const totalScrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const localY = props.smoothY - el.offsetTop;
      return Math.min(1, Math.max(0, localY / totalScrollable));
    });

    const translateX = computed(() => trackProgress.value * maxShift.value);

    // Compute per-card focus (0..1) and normalized offset (-1..1) from screen center
    const cardMetrics = computed(() => {
      const centerScreen = viewportWidth.value / 2;
      const span = Math.max(280, cardWidth.value * 0.92);
      return PROJECTS.map((_, idx) => {
        if (!useHorizontal.value) {
          return { focus: 1, distNorm: 0 };
        }
        const centerInTrack =
          cardCenters.value[idx] ??
          trackPaddingX.value +
            cardWidth.value / 2 +
            idx * (cardWidth.value + 32);
        const screenCenter = centerInTrack - translateX.value;
        const dist = screenCenter - centerScreen;
        const distNorm = Math.max(-1.2, Math.min(1.2, dist / span));
        const focus = Math.max(0, 1 - Math.abs(dist) / span);
        return { focus, distNorm };
      });
    });

    const currentFocusIndex = computed(() => {
      if (!useHorizontal.value) return 0;
      let bestIdx = 0;
      let bestFocus = -1;
      cardMetrics.value.forEach((m, idx) => {
        if (m.focus > bestFocus) {
          bestFocus = m.focus;
          bestIdx = idx;
        }
      });
      return bestIdx;
    });

    watch([translateX, useHorizontal], ([tx, horiz]) => {
      projectTrackOffset.value = horiz ? tx : 0;
    });

    watch(currentFocusIndex, (idx) => {
      activeProjectIndex.value = idx;
    });

    // Subtle velocity-driven tilt/skew during scroll
    const scrollSkewDeg = computed(() => {
      if (!useHorizontal.value) return 0;
      const raw = -props.velocity * 0.032;
      return Math.max(-3.2, Math.min(3.2, raw));
    });

    function jumpToProject(index: number) {
      const clamped = Math.max(0, Math.min(PROJECTS.length - 1, index));
      playClick(620);

      if (!useHorizontal.value || !sectionRef.value) {
        const el = cardRefs.value[clamped];
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }

      const el = sectionRef.value;
      const totalScrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const centerInTrack = cardCenters.value[clamped] ?? 0;
      const desiredShift = Math.max(
        0,
        Math.min(maxShift.value, centerInTrack - viewportWidth.value / 2),
      );
      const targetProgress =
        maxShift.value > 0 ? desiredShift / maxShift.value : 0;
      const targetY = el.offsetTop + targetProgress * totalScrollable;

      window.scrollTo({
        top: Math.round(targetY),
        behavior: "smooth",
      });
    }

    return () => {
      const activeIdx = currentFocusIndex.value;
      const activeProject = PROJECTS[activeIdx] ?? PROJECTS[0];

      return (
        <section
          ref={sectionRef}
          id="babak-2"
          aria-labelledby="projects-title"
          class={`relative ${useHorizontal.value ? "h-[380vh]" : "py-16 sm:py-24"}`}
        >
          <div
            class={
              useHorizontal.value
                ? "sticky top-0 flex min-h-screen flex-col justify-center overflow-hidden pb-8 pt-20"
                : "mx-auto max-w-[1120px] px-4 sm:px-6"
            }
          >
            {/* Header block */}
            <div class="mx-auto mb-5 w-full max-w-[1120px] px-4 sm:px-6">
              <div class="pixel-box px-5 py-4 sm:px-6 sm:py-5">
                <div class="flex flex-wrap items-center justify-between gap-3 border-b-2 border-dashed border-[var(--line)] pb-2.5">
                  <span class="font-pixel text-xs font-semibold uppercase tracking-widest text-[var(--accent-cool)]">
                    Babak 02 · Catatan Perjalanan & Jejak Karya
                  </span>
                  <div class="flex items-center gap-4">
                    {useHorizontal.value && (
                      <span class="hidden font-pixel text-xs text-[var(--muted)] lg:inline">
                        Gulir ↓ atau klik panah ← → untuk melompat
                      </span>
                    )}
                    <a
                      href="https://github.com/eeqyy"
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => playClick(600)}
                      class="font-pixel text-sm font-semibold text-[var(--accent)] no-underline hover:underline"
                    >
                      GitHub (@eeqyy) ↗
                    </a>
                  </div>
                </div>

                <div class="mt-2.5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                  <h2
                    id="projects-title"
                    class="font-pixel text-2xl font-bold leading-snug text-[var(--ink)] sm:text-3xl"
                  >
                    Studi kasus dari{" "}
                    <span class="text-[var(--accent)]">
                      setiap persinggahan.
                    </span>
                  </h2>

                  {useHorizontal.value && (
                    <div class="flex items-center gap-2.5 font-pixel text-xs text-[var(--muted)]">
                      <span>
                        {String(activeIdx + 1).padStart(2, "0")} /{" "}
                        {String(PROJECTS.length).padStart(2, "0")}
                      </span>
                      <div class="h-3 w-28 border-2 border-[var(--border-pixel)] bg-[var(--surface-soft)] p-0.5">
                        <div
                          class="h-full bg-[var(--accent)]"
                          style={{
                            width: `${Math.round(trackProgress.value * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Calibrated Horizontal Scroll Track (Desktop) / Vertical Stack (Mobile or Reduced Motion) */}
            <div
              ref={viewportRef}
              class={useHorizontal.value ? "w-full overflow-hidden py-3" : ""}
            >
              <div
                ref={trackRef}
                class={
                  useHorizontal.value
                    ? "flex w-max items-stretch gap-8 will-change-transform"
                    : "grid grid-cols-1 gap-7"
                }
                style={
                  useHorizontal.value
                    ? {
                        paddingLeft: `${trackPaddingX.value}px`,
                        paddingRight: `${trackPaddingX.value}px`,
                        transform: `translate3d(-${translateX.value.toFixed(1)}px, 0, 0)`,
                      }
                    : undefined
                }
              >
                {PROJECTS.map((project, idx) => {
                  const metric = cardMetrics.value[idx] ?? {
                    focus: 1,
                    distNorm: 0,
                  };
                  const isFocused = useHorizontal.value && idx === activeIdx;
                  const scale = useHorizontal.value
                    ? 0.94 + metric.focus * 0.08
                    : 1;
                  const opacity = useHorizontal.value
                    ? 0.76 + metric.focus * 0.24
                    : 1;
                  const innerParallax = useHorizontal.value
                    ? metric.distNorm * -22
                    : 0;

                  return (
                    <article
                      key={project.id}
                      ref={(el) => {
                        cardRefs.value[idx] = el as HTMLElement | null;
                      }}
                      data-cursor="card"
                      class={`pixel-box flex flex-col overflow-hidden transition-[border-color,box-shadow] duration-200 ${
                        isFocused ? "pixel-card-active" : ""
                      } ${useHorizontal.value ? "shrink-0" : "w-full"}`}
                      style={
                        useHorizontal.value
                          ? {
                              width: `${cardWidth.value}px`,
                              opacity: opacity.toFixed(2),
                              transform: `scale(${scale.toFixed(3)}) skewX(${scrollSkewDeg.value.toFixed(2)}deg)`,
                            }
                          : undefined
                      }
                    >
                      <a
                        href={project.href}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => playClick(610)}
                        class="group relative block aspect-[16/9] overflow-hidden border-b-[3px] border-[var(--border-pixel)] bg-[var(--surface-soft)]"
                        aria-label={`${project.ctaLabel}: ${project.title}`}
                      >
                        <img
                          src={project.image}
                          alt={`Pratinjau ${project.title}`}
                          loading="lazy"
                          class="h-full w-[114%] max-w-none object-cover transition-transform duration-500 group-hover:scale-105"
                          style={{
                            transform: `translate3d(${innerParallax.toFixed(1)}px, 0, 0)`,
                          }}
                        />
                        <span class="absolute left-3 top-3 border-2 border-[var(--border-pixel)] bg-[var(--surface)] px-2 py-0.5 font-pixel text-xs font-bold text-[var(--ink)] shadow-[2px_2px_0_0_var(--shadow-pixel)]">
                          #{project.index}
                        </span>
                        <span class="absolute right-3 top-3 border-2 border-[var(--border-pixel)] bg-[var(--accent)] px-2 py-0.5 font-pixel text-xs font-bold text-[var(--accent-ink)] shadow-[2px_2px_0_0_var(--shadow-pixel)]">
                          ↗
                        </span>
                      </a>

                      <div class="flex flex-1 flex-col p-5 sm:p-6">
                        <div class="flex items-start justify-between gap-3">
                          <div>
                            <p class="font-pixel text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-cool)]">
                              {project.category}
                            </p>
                            <h3 class="mt-1 font-pixel text-xl font-bold leading-snug text-[var(--ink)]">
                              {project.title}
                            </h3>
                          </div>
                        </div>

                        <div class="mt-3.5 grid grid-cols-1 gap-2 text-xs leading-relaxed text-[var(--muted)] sm:text-[13px]">
                          <div class="border-l-2 border-[var(--border-pixel)] pl-2.5">
                            <span class="font-pixel text-[11px] font-bold uppercase tracking-wider text-[var(--ink)]">
                              Masalah:{" "}
                            </span>
                            <span>{project.problem}</span>
                          </div>
                          <div class="border-l-2 border-[var(--border-pixel)] pl-2.5">
                            <span class="font-pixel text-[11px] font-bold uppercase tracking-wider text-[var(--ink)]">
                              Proses:{" "}
                            </span>
                            <span>{project.process}</span>
                          </div>
                          <div class="border-l-2 border-[var(--accent)] pl-2.5">
                            <span class="font-pixel text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
                              Hasil:{" "}
                            </span>
                            <span>{project.outcome}</span>
                          </div>
                        </div>

                        <div class="mt-auto pt-4">
                          <div class="border-t-2 border-dashed border-[var(--line)] pt-3">
                            <ul class="flex flex-wrap gap-1.5 list-none p-0">
                              {project.stack.map((tech) => (
                                <li
                                  key={tech}
                                  class="border-2 border-[var(--border-pixel)] bg-[var(--surface-soft)] px-2 py-0.5 font-pixel text-[11px] text-[var(--ink)]"
                                >
                                  {tech}
                                </li>
                              ))}
                            </ul>

                            <a
                              href={project.href}
                              target="_blank"
                              rel="noreferrer"
                              onClick={() => playClick(630)}
                              class="pixel-btn pixel-btn-secondary mt-3 !flex !w-full !justify-between !px-3.5 !py-2 !text-xs"
                            >
                              <span>{project.ctaLabel}</span>
                              <span aria-hidden="true">↗</span>
                            </a>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            {/* Track HUD Controls: Progress Pips + Prev/Next Pixel Arrows */}
            {useHorizontal.value && (
              <div class="mx-auto mt-3 w-full max-w-[1120px] px-4 sm:px-6">
                <div class="pixel-box flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
                  <div class="flex items-center gap-3">
                    <span class="border-2 border-[var(--border-pixel)] bg-[var(--accent)] px-2 py-0.5 font-pixel text-xs font-bold text-[var(--accent-ink)]">
                      {String(activeIdx + 1).padStart(2, "0")} /{" "}
                      {String(PROJECTS.length).padStart(2, "0")}
                    </span>
                    <span class="font-pixel text-xs font-semibold text-[var(--ink)] sm:text-sm">
                      {activeProject.title}
                    </span>
                  </div>

                  <div class="flex items-center gap-2">
                    <div
                      class="mr-1 flex items-center gap-1.5"
                      aria-label="Pilih proyek"
                    >
                      {PROJECTS.map((p, idx) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => jumpToProject(idx)}
                          aria-label={`Lompat ke ${p.title}`}
                          class={`h-2.5 border-2 border-[var(--border-pixel)] transition-all ${
                            idx === activeIdx
                              ? "w-7 bg-[var(--accent)]"
                              : "w-3 bg-[var(--surface-soft)] hover:bg-[var(--muted)]"
                          }`}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      disabled={activeIdx === 0}
                      onClick={() => jumpToProject(activeIdx - 1)}
                      aria-label="Proyek sebelumnya"
                      class="pixel-btn pixel-btn-secondary !px-2.5 !py-1 !text-xs disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      disabled={activeIdx === PROJECTS.length - 1}
                      onClick={() => jumpToProject(activeIdx + 1)}
                      aria-label="Proyek berikutnya"
                      class="pixel-btn pixel-btn-secondary !px-2.5 !py-1 !text-xs disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      →
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      );
    };
  },
});
