import { defineComponent } from "vue";
import { CHAPTERS } from "~/data/portfolio";

export default defineComponent({
  name: "StoryProgress",
  props: {
    progress: { type: Number, required: true },
    activeChapter: { type: String, required: true },
  },
  setup(props) {
    return () => {
      const current =
        CHAPTERS.find((c) => c.id === props.activeChapter) ?? CHAPTERS[0];

      return (
        <>
          {/* Top pixel progress rail */}
          <div
            class="pointer-events-none fixed inset-x-0 top-0 z-50 h-1.5 bg-black/10"
            role="progressbar"
            aria-label="Progres pembacaan cerita portofolio"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(props.progress)}
          >
            <div
              class="h-full bg-[var(--accent)] transition-[width] duration-150"
              style={{ width: `${Math.min(100, Math.max(0, props.progress))}%` }}
            />
          </div>

          {/* Floating chapter tracker on wide screens (avoids colliding with 1120px content) */}
          <aside
            class="fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-2.5 min-[1380px]:flex"
            aria-label="Penunjuk babak"
          >
            <div class="pixel-box px-2.5 py-1.5 font-pixel text-xs text-[var(--muted)]">
              Babak <span class="text-[var(--accent)]">{current.number}</span> / 04
            </div>
            <div class="pixel-box flex flex-col gap-2 p-2">
              {CHAPTERS.map((ch) => {
                const isActive = ch.id === props.activeChapter;
                return (
                  <a
                    key={ch.id}
                    href={`#${ch.id}`}
                    title={`${ch.number} · ${ch.title}`}
                    aria-label={`Lompat ke ${ch.title}`}
                    class="group flex items-center justify-end gap-2 no-underline"
                  >
                    <span
                      class={`font-pixel text-[11px] transition-opacity ${
                        isActive
                          ? "text-[var(--ink)] opacity-100"
                          : "text-[var(--muted)] opacity-0 group-hover:opacity-100"
                      }`}
                    >
                      {ch.shortLabel}
                    </span>
                    <span
                      class={`block h-3 w-3 border-2 border-[var(--border-pixel)] transition-transform ${
                        isActive
                          ? "scale-110 bg-[var(--accent)]"
                          : "bg-[var(--surface-soft)] group-hover:scale-110"
                      }`}
                    />
                  </a>
                );
              })}
            </div>
          </aside>
        </>
      );
    };
  },
});
