import { computed, defineComponent, onBeforeUnmount, onMounted, ref } from "vue";
import { useRetroAudio } from "~/composables/useRetroAudio";
import { useSceneInteraction } from "~/composables/useSceneInteraction";

interface BurstParticle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  kind: "heart" | "star";
  life: number;
}

const DAY_LINES = [
  "Tips: Klik mercusuar di latar untuk memanggil burung camar piksel!",
  "Tips: Arahkan kursor ke awan di langit—mereka bakal memantul lembut!",
  "Fun fact: Eki berasal dari Garut dan suka main gitar di waktu luang.",
  "Di Babak 02, gulir pelan untuk melihat kartu proyek meluncur horizontal!",
  "Coba nyalakan Mode Malam di kanan atas—klik mercusuar agar lampunya mengikuti kursor!",
  "Eki juga membangun Xora Tech untuk membantu UMKM masuk ke ranah digital.",
  "Kamu bisa menyalakan efek suara retro lewat tombol SFX di header!",
];

const NIGHT_LINES = [
  "Malam yang tenang... klik di mana saja untuk melihat kunang-kunang berhamburan!",
  "Coba klik puncak mercusuar—sorotan lampunya akan mengunci & mengikuti kursormu!",
  "Lihat lentera kecilku! Di puncak menara, cahaya mercusuar berputar 360°.",
  "Fun fact: Selain ngoding, Eki suka menggambar, menulis, dan membaca.",
  "Saat cahaya mercusuar mengarah ke kita, pendar pikselnya ikut menyala terang!",
  "Punya ide proyek seru? Lompat ke Babak 04 untuk mengirim sinyal ke Eki.",
];

export default defineComponent({
  name: "PixelMascot",
  props: {
    isNight: { type: Boolean, required: true },
    isScrolling: { type: Boolean, required: true },
    activeChapter: { type: String, required: true },
    progress: { type: Number, required: true },
  },
  setup(props) {
    const { playChime } = useRetroAudio();
    const {
      isHoveringLighthouse,
      isPlayingWithSky,
      activeProjectIndex,
      scrollDirection,
    } = useSceneInteraction();

    const mascotRef = ref<HTMLButtonElement | null>(null);
    const isHovered = ref(false);
    const isJumping = ref(false);
    const bubbleText = ref<string | null>(null);
    const frame = ref(0); // 0..3 sprite frame
    const eyeDirX = ref(0); // -1 | 0 | 1
    const eyeDirY = ref(0); // -1 | 0 | 1
    const particles = ref<BurstParticle[]>([]);

    let frameTimer = 0;
    let bubbleTimer = 0;
    let jumpTimer = 0;
    let particleRaf = 0;
    let particleSeed = 1;
    let reducedMotion = false;

    const isPointing = computed(
      () => props.activeChapter === "babak-2" && !props.isScrolling,
    );
    const isDrowsy = computed(
      () =>
        props.isNight &&
        !props.isScrolling &&
        !isHovered.value &&
        !isJumping.value &&
        !isPlayingWithSky.value,
    );

    function showRandomDialog() {
      const pool = props.isNight ? NIGHT_LINES : DAY_LINES;
      let next = pool[Math.floor(Math.random() * pool.length)];
      if (next === bubbleText.value && pool.length > 1) {
        next = pool[(pool.indexOf(next) + 1) % pool.length];
      }
      bubbleText.value = next;
      window.clearTimeout(bubbleTimer);
      bubbleTimer = window.setTimeout(() => {
        bubbleText.value = null;
      }, 4800);
    }

    function spawnBurst() {
      const next: BurstParticle[] = [];
      for (let i = 0; i < 7; i++) {
        const angle = -Math.PI * 0.85 + (i / 6) * Math.PI * 0.7;
        const speed = 1.6 + Math.random() * 1.4;
        next.push({
          id: particleSeed++,
          x: 0,
          y: -8,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          kind: i % 2 === 0 ? "heart" : "star",
          life: 1,
        });
      }
      particles.value = next;

      if (!particleRaf && !reducedMotion) {
        particleRaf = requestAnimationFrame(stepParticles);
      }
    }

    function stepParticles() {
      particles.value = particles.value
        .map((p) => ({
          ...p,
          x: p.x + p.vx,
          y: p.y + p.vy,
          vy: p.vy + 0.08,
          life: p.life - 0.028,
        }))
        .filter((p) => p.life > 0);

      if (particles.value.length > 0) {
        particleRaf = requestAnimationFrame(stepParticles);
      } else {
        particleRaf = 0;
      }
    }

    function handleClick() {
      playChime();
      showRandomDialog();

      if (!reducedMotion) {
        isJumping.value = true;
        spawnBurst();
        window.clearTimeout(jumpTimer);
        jumpTimer = window.setTimeout(() => {
          isJumping.value = false;
        }, 380);
      }
    }

    function handlePointerMove(e: PointerEvent) {
      const el = mascotRef.value;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;

      eyeDirX.value = dx > 28 ? 1 : dx < -28 ? -1 : 0;
      eyeDirY.value = dy > 28 ? 1 : dy < -28 ? -1 : 0;
    }

    onMounted(() => {
      reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      window.addEventListener("pointermove", handlePointerMove, { passive: true });

      if (!reducedMotion) {
        frameTimer = window.setInterval(() => {
          frame.value = (frame.value + 1) % 4;
        }, 210);
      }
    });

    onBeforeUnmount(() => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.clearInterval(frameTimer);
      window.clearTimeout(bubbleTimer);
      window.clearTimeout(jumpTimer);
      if (particleRaf) cancelAnimationFrame(particleRaf);
    });

    return () => {
      const walkStep = props.isScrolling ? (frame.value % 2 === 0 ? -1 : 1) : 0;
      const bobY =
        !reducedMotion && !props.isScrolling && frame.value % 2 === 1 ? -1 : 0;
      const waveUp = isHovered.value && frame.value % 2 === 0;
      const horizontalSlide = reducedMotion
        ? 0
        : Math.round((props.progress / 100) * 28);
      const facingScaleX =
        props.activeChapter === "babak-2" && props.isScrolling
          ? scrollDirection.value
          : 1;

      return (
        <div
          class="fixed bottom-3 left-3 z-40 flex flex-col items-start gap-2 sm:bottom-5 sm:left-5"
          style={{
            transform: `translate3d(${horizontalSlide}px, 0, 0)`,
            transition: "transform 160ms linear",
          }}
        >
          {/* Speech dialog bubble */}
          {bubbleText.value && (
            <div
              role="status"
              aria-live="polite"
              class="pixel-box relative max-w-[260px] p-3 text-xs leading-relaxed text-[var(--ink)] sm:max-w-[290px] sm:text-[13px]"
            >
              <p class="font-pixel text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
                Eqy · Penjaga Kecil
              </p>
              <p class="mt-1">{bubbleText.value}</p>
            </div>
          )}

          {/* Burst particles (hearts & pixel stars) */}
          <div class="pointer-events-none relative h-0 w-0">
            {particles.value.map((p) => (
              <svg
                key={p.id}
                viewBox="0 0 8 8"
                shape-rendering="crispEdges"
                class="pixel-art absolute left-7 top-0 h-3.5 w-3.5"
                style={{
                  transform: `translate3d(${Math.round(p.x)}px, ${Math.round(p.y)}px, 0)`,
                  opacity: p.life,
                }}
              >
                {p.kind === "heart" ? (
                  <>
                    <rect x="1" y="2" width="2" height="2" fill="#e86a73" />
                    <rect x="4" y="2" width="2" height="2" fill="#e86a73" />
                    <rect x="1" y="3" width="5" height="2" fill="#e86a73" />
                    <rect x="2" y="5" width="3" height="1" fill="#e86a73" />
                    <rect x="3" y="6" width="1" height="1" fill="#e86a73" />
                  </>
                ) : (
                  <>
                    <rect x="3" y="1" width="2" height="6" fill="#ffd56b" />
                    <rect x="1" y="3" width="6" height="2" fill="#ffd56b" />
                  </>
                )}
              </svg>
            ))}
          </div>

          {/* Interactive Pixel Mascot Button */}
          <button
            ref={mascotRef}
            type="button"
            data-cursor="mascot"
            aria-label="Maskot pemandu Eqy. Klik untuk tips, fun fact, dan animasi"
            onClick={handleClick}
            onMouseenter={() => {
              isHovered.value = true;
            }}
            onMouseleave={() => {
              isHovered.value = false;
            }}
            class="pixel-box group relative flex items-center gap-2.5 px-2.5 py-2 transition-transform duration-150 focus-visible:outline-none"
            style={{
              transform: isJumping.value
                ? "translate3d(0, -14px, 0) scale(1.06)"
                : isHovered.value
                  ? "translate3d(0, -3px, 0)"
                  : "translate3d(0, 0, 0)",
            }}
          >
            {/* Cute hover / sky reaction emote */}
            {(isHovered.value || isPointing.value || isHoveringLighthouse.value || isPlayingWithSky.value) && (
              <span
                aria-hidden="true"
                class="absolute -right-2 -top-3 border-2 border-[var(--border-pixel)] bg-[var(--accent)] px-1.5 py-0.5 font-pixel text-[10px] font-bold text-[var(--accent-ink)]"
              >
                {isHovered.value
                  ? "!"
                  : isHoveringLighthouse.value
                    ? "✦"
                    : isPlayingWithSky.value
                      ? "♪"
                      : "→"}
              </span>
            )}

            {/* 32x32 Integer Pixel Grid Fox Mascot */}
            <svg
              viewBox="0 0 32 32"
              class="pixel-art h-12 w-12 shrink-0 transition-transform duration-150 sm:h-14 sm:w-14"
              style={{ transform: `scaleX(${facingScaleX})` }}
              shape-rendering="crispEdges"
              aria-hidden="true"
            >
              {/* Ground shadow */}
              <rect x="8" y="29" width="14" height="2" fill="#000000" fill-opacity="0.22" />

              {/* Fluffy fox tail */}
              <rect x="4" y={20 + bobY} width="6" height="5" fill="#d97149" />
              <rect x="2" y={18 + bobY} width="4" height="4" fill="#fdf3df" />

              {/* Walking/Idle Feet */}
              <rect x={11 + walkStep} y="27" width="3" height="3" fill="#3a302d" />
              <rect x={17 - walkStep} y="27" width="3" height="3" fill="#3a302d" />

              {/* Cozy Cloak / Body */}
              <rect x="10" y={18 + bobY} width="11" height="9" fill="#35687a" />
              <rect x="12" y={19 + bobY} width="7" height="7" fill="#467e92" />
              {/* Warm Scarf */}
              <rect x="10" y={16 + bobY} width="11" height="3" fill="#e06d4d" />
              <rect x="18" y={18 + bobY} width="3" height="4" fill="#c95738" />

              {/* Head & Ears */}
              <rect x="9" y={8 + bobY} width="3" height="4" fill="#d97149" />
              <rect x="19" y={8 + bobY} width="3" height="4" fill="#d97149" />
              <rect x="10" y={9 + bobY} width="1" height="2" fill="#3a302d" />
              <rect x="20" y={9 + bobY} width="1" height="2" fill="#3a302d" />
              <rect x="9" y={11 + bobY} width="13" height="6" fill="#e37c52" />
              {/* Cream cheeks & muzzle */}
              <rect x="9" y={14 + bobY} width="4" height="3" fill="#fdf3df" />
              <rect x="18" y={14 + bobY} width="4" height="3" fill="#fdf3df" />
              <rect x="14" y={14 + bobY} width="3" height="3" fill="#fdf3df" />
              <rect x="15" y={15 + bobY} width="1" height="1" fill="#2b2422" />

              {/* Expressive Eyes tracking cursor / drowsy at night */}
              {isDrowsy.value ? (
                <>
                  <rect x="11" y={13 + bobY} width="3" height="1" fill="#2b2422" />
                  <rect x="17" y={13 + bobY} width="3" height="1" fill="#2b2422" />
                </>
              ) : (
                <>
                  <rect x="11" y={12 + bobY} width="2" height="2" fill="#ffffff" />
                  <rect x="18" y={12 + bobY} width="2" height="2" fill="#ffffff" />
                  <rect
                    x={11 + (eyeDirX.value > 0 ? 1 : 0)}
                    y={12 + bobY + (eyeDirY.value > 0 ? 1 : 0)}
                    width="1"
                    height="1"
                    fill="#1f1a1c"
                  />
                  <rect
                    x={18 + (eyeDirX.value > 0 ? 1 : 0)}
                    y={12 + bobY + (eyeDirY.value > 0 ? 1 : 0)}
                    width="1"
                    height="1"
                    fill="#1f1a1c"
                  />
                </>
              )}

              {/* Waving / Pointing Paw / Night Lantern */}
              {isPointing.value ? (
                <>
                  <rect x="21" y={16 + bobY} width="2" height="5" fill="#e37c52" />
                  <rect x="21" y={13 + bobY} width="3" height="3" fill="#ffd56b" />
                </>
              ) : waveUp ? (
                <rect x="21" y={15 + bobY} width="3" height="4" fill="#e37c52" />
              ) : (
                <rect x="20" y={20 + bobY} width="3" height="3" fill="#e37c52" />
              )}

              {/* Tiny glowing pixel lantern in Night Mode */}
              {props.isNight && (
                <>
                  <rect x="23" y={21 + bobY} width="4" height="5" fill="#3a302d" />
                  <rect x="24" y={22 + bobY} width="2" height="3" fill="#ffe178" />
                  <rect
                    x="22"
                    y={20 + bobY}
                    width="6"
                    height="7"
                    fill="#ffd56b"
                    fill-opacity="0.24"
                  />
                </>
              )}
            </svg>

            <div class="hidden pr-1 text-left sm:block">
              <div class="font-pixel text-xs font-bold leading-none text-[var(--ink)]">
                Eqy
              </div>
              <div class="mt-1 font-pixel text-[10px] leading-none text-[var(--muted)]">
                {props.isScrolling
                  ? props.activeChapter === "babak-2"
                    ? scrollDirection.value > 0
                      ? "Berlari →"
                      : "← Berlari"
                    : "Berjalan..."
                  : isPointing.value
                    ? `Karya #0${activeProjectIndex.value + 1} ↑`
                    : "Klik aku!"}
              </div>
            </div>
          </button>
        </div>
      );
    };
  },
});
