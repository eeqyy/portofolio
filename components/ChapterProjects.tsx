import { computed, defineComponent, onBeforeUnmount, onMounted, ref } from "vue";
import { useRetroAudio } from "~/composables/useRetroAudio";
import { PROJECTS } from "~/data/portfolio";

export default defineComponent({
  name: "ChapterProjects",
  props: {
    smoothY: { type: Number, default: 0 },
    reducedMotion: { type: Boolean, default: false },
  },
  setup(props) {
    const sectionRef = ref<HTMLElement | null>(null);
    const viewportRef = ref<HTMLDivElement | null>(null);
    const trackRef = ref<HTMLDivElement | null>(null);
    const maxShift = ref(0);
    const isDesktop = ref(false);
    const { playClick } = useRetroAudio();

    let ro: ResizeObserver | null = null;
    let mq: MediaQueryList | null = null;

    function measure() {
      if (!viewportRef.value || !trackRef.value) return;
      const vw = viewportRef.value.clientWidth;
      const tw = trackRef.value.scrollWidth;
      maxShift.value = Math.max(0, tw - vw);
    }

    function syncDesktop(e?: MediaQueryListEvent) {
      isDesktop.value = e ? e.matches : Boolean(mq?.matches);
      measure();
    }

    onMounted(() => {
      mq = window.matchMedia("(min-width: 768px)");
      syncDesktop();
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

    // 0..1 progress across the sticky horizontal track
    const trackProgress = computed(() => {
      if (!useHorizontal.value || !sectionRef.value) return 0;
      const el = sectionRef.value;
      const totalScrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const localY = props.smoothY - el.offsetTop;
      return Math.min(1, Math.max(0, localY / totalScrollable));
    });

    const translateX = computed(() => trackProgress.value * maxShift.value);

    return () => (
      <section
        ref={sectionRef}
        id="babak-2"
        aria-labelledby="projects-title"
        class={`relative ${useHorizontal.value ? "h-[280vh]" : "py-16 sm:py-24"}`}
      >
        <div
          class={
            useHorizontal.value
              ? "sticky top-0 flex min-h-screen flex-col justify-center overflow-hidden py-20"
              : "mx-auto max-w-[1120px] px-4 sm:px-6"
          }
        >
          {/* Header block */}
          <div class="mx-auto mb-6 w-full max-w-[1120px] px-4 sm:px-6">
            <div class="pixel-box p-5 sm:p-6">
              <div class="flex flex-wrap items-center justify-between gap-3 border-b-2 border-dashed border-[var(--line)] pb-3">
                <span class="font-pixel text-xs font-semibold uppercase tracking-widest text-[var(--accent-cool)]">
                  Babak 02 · Catatan Perjalanan & Jejak Karya
                </span>
                <div class="flex items-center gap-4">
                  {useHorizontal.value && (
                    <span class="hidden font-pixel text-xs text-[var(--muted)] lg:inline">
                      Scroll ↓ untuk menggeser lintasan →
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

              <div class="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <h2
                  id="projects-title"
                  class="font-pixel text-2xl font-bold leading-snug text-[var(--ink)] sm:text-3xl"
                >
                  Studi kasus dari{" "}
                  <span class="text-[var(--accent)]">setiap persinggahan.</span>
                </h2>

                {useHorizontal.value && (
                  <div class="flex items-center gap-2 font-pixel text-xs text-[var(--muted)]">
                    <span>Progres Jalur</span>
                    <div class="h-3 w-28 border-2 border-[var(--border-pixel)] bg-[var(--surface-soft)] p-0.5">
                      <div
                        class="h-full bg-[var(--accent)]"
                        style={{ width: `${Math.round(trackProgress.value * 100)}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Horizontal Scroll Track (Desktop) / Vertical Stack (Mobile or Reduced Motion) */}
          <div
            ref={viewportRef}
            class={
              useHorizontal.value
                ? "mx-auto w-full max-w-[1120px] overflow-visible px-4 sm:px-6"
                : ""
            }
          >
            <div
              ref={trackRef}
              class={
                useHorizontal.value
                  ? "flex w-max items-stretch gap-7 will-change-transform"
                  : "grid grid-cols-1 gap-7"
              }
              style={
                useHorizontal.value
                  ? { transform: `translate3d(-${translateX.value.toFixed(1)}px, 0, 0)` }
                  : undefined
              }
            >
              {PROJECTS.map((project, idx) => {
                // Subtle internal parallax inside each project thumbnail
                const innerParallax = useHorizontal.value
                  ? (trackProgress.value - idx * 0.35) * -18
                  : 0;

                return (
                  <article
                    key={project.id}
                    data-cursor="card"
                    class={`pixel-box pixel-card-interactive flex flex-col overflow-hidden ${
                      useHorizontal.value
                        ? "w-[74vw] max-w-[500px] shrink-0"
                        : "w-full"
                    }`}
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
                        class="h-full w-[112%] max-w-none object-cover transition-transform duration-500 group-hover:scale-105"
                        style={{
                          transform: `translate3d(${innerParallax.toFixed(1)}px, 0, 0)`,
                        }}
                      />
                      <span class="absolute left-3 top-3 border-2 border-[var(--border-pixel)] bg-[var(--surface)] px-2 py-0.5 font-pixel text-xs font-bold text-[var(--ink)] shadow-[2px_2px_0_0_var(--shadow-pixel)]">
                        #{project.index}
                      </span>
                      <span
                        aria-hidden="true"
                        class="absolute right-3 top-3 border-2 border-[var(--border-pixel)] bg-[var(--accent)] px-2 py-0.5 font-pixel text-xs font-bold text-[var(--accent-ink)] shadow-[2px_2px_0_0_var(--shadow-pixel)]"
                      >
                        ↗
                      </span>
                    </a>

                    <div class="flex flex-1 flex-col p-5 sm:p-6">
                      <p class="font-pixel text-xs font-semibold uppercase tracking-wider text-[var(--accent-cool)]">
                        {project.category}
                      </p>
                      <h3 class="mt-1 font-pixel text-xl font-bold leading-snug text-[var(--ink)]">
                        {project.title}
                      </h3>

                      <div class="mt-3.5 space-y-2.5 text-sm leading-relaxed text-[var(--muted)]">
                        <div>
                          <span class="font-pixel text-xs font-bold uppercase tracking-wider text-[var(--ink)]">
                            Masalah:
                          </span>{" "}
                          <span>{project.problem}</span>
                        </div>
                        <div>
                          <span class="font-pixel text-xs font-bold uppercase tracking-wider text-[var(--ink)]">
                            Proses:
                          </span>{" "}
                          <span>{project.process}</span>
                        </div>
                        <div>
                          <span class="font-pixel text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                            Hasil:
                          </span>{" "}
                          <span>{project.outcome}</span>
                        </div>
                      </div>

                      <div class="mt-4 border-t-2 border-dashed border-[var(--line)] pt-3.5">
                        <ul class="flex flex-wrap gap-1.5 list-none p-0">
                          {project.stack.map((tech) => (
                            <li
                              key={tech}
                              class="border-2 border-[var(--border-pixel)] bg-[var(--surface-soft)] px-2 py-0.5 font-pixel text-xs text-[var(--ink)]"
                            >
                              {tech}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    );
  },
});
