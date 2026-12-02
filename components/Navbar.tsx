import { defineComponent, ref } from "vue";
import { useRetroAudio } from "~/composables/useRetroAudio";
import { CHAPTERS } from "~/data/portfolio";
import { PixelAudioIcon, PixelSkyIcon } from "./PixelArtAssets";

export default defineComponent({
  name: "Navbar",
  props: {
    isNight: { type: Boolean, required: true },
    activeChapter: { type: String, required: true },
  },
  emits: ["toggleSky"],
  setup(props, { emit }) {
    const menuOpen = ref(false);
    const { sfxEnabled, toggleSfx, playClick, playSkyShift } = useRetroAudio();

    function handleToggleSky() {
      playSkyShift(!props.isNight);
      emit("toggleSky");
    }

    function handleNavClick() {
      playClick(580);
      menuOpen.value = false;
    }

    return () => (
      <header class="sticky top-0 z-40 px-4 pt-3 sm:px-6 sm:pt-4">
        <div class="pixel-box mx-auto flex max-w-[1120px] items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <a
            href="#babak-1"
            onClick={() => playClick(640)}
            class="font-pixel text-2xl font-bold tracking-tight text-[var(--ink)] no-underline"
            aria-label="Eki, kembali ke awal cerita"
          >
            eki<span class="text-[var(--accent)]">.</span>
          </a>

          <nav
            class="hidden items-center gap-6 md:flex"
            aria-label="Navigasi babak cerita"
          >
            {CHAPTERS.map((ch) => {
              const isActive = props.activeChapter === ch.id;
              return (
                <a
                  key={ch.id}
                  href={`#${ch.id}`}
                  onClick={() => playClick(540)}
                  class={`font-pixel text-sm font-medium no-underline transition-colors ${
                    isActive
                      ? "text-[var(--accent)]"
                      : "text-[var(--muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  <span class="mr-1 opacity-70">{ch.number}.</span>
                  {ch.shortLabel}
                </a>
              );
            })}
          </nav>

          <div class="flex items-center gap-2">
            <button
              type="button"
              class="pixel-btn pixel-btn-secondary !px-2.5 !py-1.5 !text-xs sm:!px-3 sm:!py-2"
              aria-pressed={sfxEnabled.value}
              aria-label={
                sfxEnabled.value
                  ? "Matikan efek suara retro"
                  : "Nyalakan efek suara retro"
              }
              title={sfxEnabled.value ? "SFX Retro: Nyala" : "SFX Retro: Mati"}
              onClick={toggleSfx}
            >
              <PixelAudioIcon enabled={sfxEnabled.value} />
              <span class="hidden sm:inline">
                {sfxEnabled.value ? "SFX On" : "SFX"}
              </span>
            </button>

            <button
              type="button"
              class="pixel-btn pixel-btn-secondary !px-3 !py-1.5 !text-xs sm:!px-3.5 sm:!py-2 sm:!text-sm"
              aria-pressed={props.isNight}
              onClick={handleToggleSky}
            >
              <PixelSkyIcon isNight={props.isNight} />
              <span>{props.isNight ? "Siang" : "Malam"}</span>
            </button>

            <button
              type="button"
              class="pixel-btn pixel-btn-secondary !px-2.5 !py-1.5 !text-xs md:hidden"
              aria-expanded={menuOpen.value}
              aria-label="Buka menu navigasi"
              onClick={() => {
                playClick(500);
                menuOpen.value = !menuOpen.value;
              }}
            >
              {menuOpen.value ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {menuOpen.value && (
          <nav
            class="pixel-box mx-auto mt-2 flex max-w-[1120px] flex-col gap-2 p-3 md:hidden"
            aria-label="Navigasi mobile"
          >
            {CHAPTERS.map((ch) => (
              <a
                key={ch.id}
                href={`#${ch.id}`}
                onClick={handleNavClick}
                class={`flex items-center justify-between border-b border-[var(--line)] px-2 py-2 font-pixel text-sm no-underline last:border-b-0 ${
                  props.activeChapter === ch.id
                    ? "text-[var(--accent)]"
                    : "text-[var(--ink)]"
                }`}
              >
                <span>
                  {ch.number} · {ch.title}
                </span>
                <span aria-hidden="true">→</span>
              </a>
            ))}
          </nav>
        )}
      </header>
    );
  },
});
