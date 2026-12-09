import { computed, defineComponent, onMounted, ref, watch } from "vue";
import { useHead } from "#imports";
import ChapterAbout from "~/components/ChapterAbout";
import ChapterContact from "~/components/ChapterContact";
import ChapterHero from "~/components/ChapterHero";
import ChapterProjects from "~/components/ChapterProjects";
import Navbar from "~/components/Navbar";
import PixelCursor from "~/components/PixelCursor";
import PixelMascot from "~/components/PixelMascot";
import PixelScene from "~/components/PixelScene";
import StoryProgress from "~/components/StoryProgress";
import { useScrollReveal } from "~/composables/useReveal";
import { useSceneInteraction } from "~/composables/useSceneInteraction";
import { useSmoothScroll } from "~/composables/useSmoothScroll";
import { CHAPTERS } from "~/data/portfolio";

export default defineComponent({
  name: "HomePage",
  setup() {
    const isNight = ref(false);
    const activeChapter = ref(CHAPTERS[0].id);

    const { rootRef } = useScrollReveal();
    const { smoothY, velocity, progress, isScrolling, reducedMotion } = useSmoothScroll();
    const { scrollDirection } = useSceneInteraction();

    useHead({
      meta: [
        {
          name: "theme-color",
          content: computed(() => (isNight.value ? "#14172f" : "#cfe8f2")),
        },
      ],
    });

    function syncSkyDom(night: boolean) {
      if (!import.meta.client) return;
      document.documentElement.classList.toggle("is-night", night);
    }

    function toggleSky() {
      isNight.value = !isNight.value;
      syncSkyDom(isNight.value);
      try {
        localStorage.setItem("eki-sky-mode", isNight.value ? "night" : "day");
      } catch {
        // Ignore storage errors in restricted browsing contexts
      }
    }

    function updateActiveChapter(y: number) {
      if (!import.meta.client) return;
      const anchorY = y + window.innerHeight * 0.38;
      let currentId = CHAPTERS[0].id;
      for (const ch of CHAPTERS) {
        const el = document.getElementById(ch.id);
        if (el && el.offsetTop <= anchorY) {
          currentId = ch.id;
        }
      }
      activeChapter.value = currentId;
    }

    watch(smoothY, (y) => {
      updateActiveChapter(y);
    });

    watch(velocity, (v) => {
      if (v > 0.35) scrollDirection.value = 1;
      else if (v < -0.35) scrollDirection.value = -1;
    });

    onMounted(() => {
      try {
        const saved = localStorage.getItem("eki-sky-mode");
        if (saved === "night") {
          isNight.value = true;
        }
      } catch {
        // Ignore storage errors
      }
      syncSkyDom(isNight.value);
      updateActiveChapter(window.scrollY || 0);
    });

    return () => (
      <div
        ref={rootRef}
        class={`pixel-world relative ${isNight.value ? "is-night" : ""}`}
      >
        <PixelCursor isNight={isNight.value} />

        <PixelScene isNight={isNight.value} smoothY={smoothY.value} />

        <StoryProgress
          progress={progress.value}
          activeChapter={activeChapter.value}
        />

        <PixelMascot
          isNight={isNight.value}
          isScrolling={isScrolling.value}
          activeChapter={activeChapter.value}
          progress={progress.value}
        />

        <div class="relative z-10">
          <Navbar
            isNight={isNight.value}
            activeChapter={activeChapter.value}
            onToggleSky={toggleSky}
          />

          <main>
            <ChapterHero
              isNight={isNight.value}
              smoothY={smoothY.value}
              reducedMotion={reducedMotion.value}
            />
            <ChapterProjects
              smoothY={smoothY.value}
              activeChapter={activeChapter.value}
              reducedMotion={reducedMotion.value}
            />
            <ChapterAbout isNight={isNight.value} />
            <ChapterContact />
          </main>
        </div>
      </div>
    );
  },
});
