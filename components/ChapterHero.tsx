import { computed, defineComponent, onBeforeUnmount, ref } from "vue";
import { useRetroAudio } from "~/composables/useRetroAudio";

const STORY_BEATS = [
  {
    tag: "Beat 01 · Tiba di Pesisir",
    headlinePrefix: "Halo, saya ",
    headlineAccent: "Rizki Dzulfikar",
    headlineSuffix: " (Eki)",
    body: "Di tepi padang yang tenang ini berdiri sebuah mercusuar kecil—tempat saya merawat keseimbangan antara arsitektur kode yang rapi dan desain visual yang hidup.",
  },
  {
    tag: "Beat 02 · Lentera & Kerajinan",
    headlinePrefix: "Membangun produk yang terasa ",
    headlineAccent: "hangat & manusiawi",
    headlineSuffix: ".",
    body: "Dari Garut, saya merancang aplikasi web full-stack dari nol: menyusun alur data, API, hingga mikro-interaksi piksel yang tenang namun berkarakter.",
  },
  {
    tag: "Beat 03 · Mulai Perjalanan",
    headlinePrefix: "Mari telusuri ",
    headlineAccent: "jejak karya",
    headlineSuffix: " di balik cahaya.",
    body: "Gulir terus ke bawah untuk melintasi galeri horizontal proyek, bertemu penjaga mercusuar, atau klik Eqy di pojok kiri bawah untuk tips interaktif.",
  },
];

export default defineComponent({
  name: "ChapterHero",
  props: {
    isNight: { type: Boolean, required: true },
    smoothY: { type: Number, default: 0 },
    reducedMotion: { type: Boolean, default: false },
  },
  setup(props) {
    const sectionRef = ref<HTMLElement | null>(null);
    const manualBeat = ref<number | null>(null);
    const { playClick } = useRetroAudio();
    let beatTimer = 0;

    const scrollBeat = computed(() => {
      if (props.reducedMotion || !sectionRef.value) return 0;
      const el = sectionRef.value;
      const maxRange = Math.max(1, el.offsetHeight - window.innerHeight);
      const localY = Math.max(0, props.smoothY - el.offsetTop);
      const ratio = Math.min(1, localY / maxRange);
      if (ratio < 0.34) return 0;
      if (ratio < 0.68) return 1;
      return 2;
    });

    const activeBeatIndex = computed(() =>
      manualBeat.value !== null ? manualBeat.value : scrollBeat.value,
    );

    const activeBeat = computed(() => STORY_BEATS[activeBeatIndex.value]);

    function selectBeat(index: number) {
      playClick(600);
      manualBeat.value = index;
      window.clearTimeout(beatTimer);
      beatTimer = window.setTimeout(() => {
        manualBeat.value = null;
      }, 3600);
    }

    onBeforeUnmount(() => {
      window.clearTimeout(beatTimer);
    });

    return () => (
      <section
        ref={sectionRef}
        id="babak-1"
        aria-labelledby="hero-title"
        class={`relative mx-auto max-w-[1120px] px-4 sm:px-6 ${
          props.reducedMotion ? "py-14" : "md:h-[210vh]"
        }`}
      >
        <div
          class={`flex min-h-[calc(100svh-88px)] flex-col justify-start pb-28 pt-6 md:justify-center md:pb-12 md:pt-8 ${
            props.reducedMotion ? "" : "md:sticky md:top-16 md:min-h-[82vh]"
          }`}
        >
          <div class="w-full md:max-w-[540px] lg:max-w-[590px]">
            {/* Chapter tag */}
            <div class="mb-4 inline-flex items-center gap-2 border-2 border-[var(--border-pixel)] bg-[var(--surface)] px-3 py-1 font-pixel text-xs font-semibold uppercase tracking-wider text-[var(--muted)] shadow-[2px_2px_0_0_var(--shadow-pixel)]">
              <span class="inline-block h-2 w-2 bg-[var(--accent)]" />
              <span>Babak 01 · Mercusuar di Tepi Padang</span>
            </div>

            {/* Cozy RPG-style opening dialog card */}
            <div class="pixel-box p-6 sm:p-8">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <p class="font-pixel text-xs font-semibold uppercase tracking-wider text-[var(--accent-cool)] sm:text-sm">
                  {activeBeat.value.tag} · Garut, Indonesia
                </p>

                {/* Story beat selector pips */}
                <div class="flex items-center gap-1.5" aria-label="Tahap narasi pembuka">
                  {STORY_BEATS.map((beat, idx) => (
                    <button
                      key={beat.tag}
                      type="button"
                      onClick={() => selectBeat(idx)}
                      aria-label={`Tampilkan ${beat.tag}`}
                      class={`h-2.5 w-5 border-2 border-[var(--border-pixel)] transition-colors ${
                        activeBeatIndex.value === idx
                          ? "bg-[var(--accent)]"
                          : "bg-[var(--surface-soft)] hover:bg-[var(--muted)]"
                      }`}
                    />
                  ))}
                </div>
              </div>

              <h1
                id="hero-title"
                class="mt-3 font-pixel text-3xl font-bold leading-[1.12] tracking-tight text-[var(--ink)] sm:text-5xl"
              >
                {activeBeat.value.headlinePrefix}
                <span class="text-[var(--accent)]">
                  {activeBeat.value.headlineAccent}
                </span>
                {activeBeat.value.headlineSuffix}
                <span class="pixel-caret ml-0.5 inline-block text-[var(--accent)]">
                  _
                </span>
              </h1>

              <p class="mt-4 min-h-[78px] text-base leading-relaxed text-[var(--muted)] sm:text-[17px]">
                {activeBeat.value.body}
              </p>

              <div class="mt-6 flex flex-wrap items-center gap-3.5">
                <a
                  href="#babak-2"
                  onClick={() => playClick(620)}
                  class="pixel-btn pixel-btn-primary"
                >
                  <span>Jelajahi Jejak Karya</span>
                  <span aria-hidden="true">↓</span>
                </a>
                <a
                  href="#babak-4"
                  onClick={() => playClick(540)}
                  class="pixel-btn pixel-btn-secondary"
                >
                  <span>Kirim Sinyal</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>

              <div class="mt-6 flex flex-wrap items-center justify-between gap-2 border-t-2 border-dashed border-[var(--line)] pt-4 font-pixel text-xs text-[var(--muted)]">
                <span>
                  {props.isNight
                    ? "✦ Cahaya mercusuar berputar 360° & kunang-kunang bermunculan."
                    : "☁ Arahkan kursor ke awan di langit atau gulir pelan untuk membaca."}
                </span>
                <a
                  href="#babak-2"
                  onClick={() => playClick(520)}
                  class="font-pixel text-xs font-semibold text-[var(--accent-cool)] no-underline hover:underline"
                >
                  Babak 02 ↓
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  },
});
