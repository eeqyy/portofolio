import { defineComponent } from "vue";
import { useRetroAudio } from "~/composables/useRetroAudio";
import { CONTACTS } from "~/data/portfolio";

export default defineComponent({
  name: "ChapterContact",
  setup() {
    const { playClick } = useRetroAudio();

    return () => (
      <footer
        id="babak-4"
        aria-labelledby="contact-title"
        class="relative mx-auto max-w-[1120px] px-4 pb-24 pt-12 sm:px-6 sm:pb-28 sm:pt-16"
      >
        <div
          data-reveal
          class="pixel-reveal pixel-box p-6 sm:p-10"
        >
          <div class="flex flex-col justify-between gap-6 border-b-2 border-dashed border-[var(--line)] pb-7 md:flex-row md:items-end">
            <div class="max-w-xl">
              <span class="font-pixel text-xs font-semibold uppercase tracking-widest text-[var(--accent-cool)]">
                Babak 04 · Mengirim Sinyal
              </span>
              <h2
                id="contact-title"
                class="mt-3 font-pixel text-3xl font-bold leading-tight text-[var(--ink)] sm:text-4xl"
              >
                Mari buat sesuatu yang{" "}
                <span class="text-[var(--accent)]">berarti.</span>
              </h2>
              <p class="mt-3 text-base leading-relaxed text-[var(--muted)]">
                Mercusuar selalu terbuka untuk sinyal baru—baik kolaborasi
                proyek web, peluang magang, maupun eksperimen kreatif bersama.
                Balasan tercepat melalui email.
              </p>
            </div>

            <a
              href="mailto:eqy.dev@gmail.com"
              onClick={() => playClick(660)}
              class="pixel-btn pixel-btn-primary shrink-0"
            >
              <span>Kirim Email Sekarang</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>

          <ul class="mt-6 grid grid-cols-1 gap-3 list-none p-0 sm:grid-cols-2 lg:grid-cols-3">
            {CONTACTS.map((contact) => (
              <li key={contact.label}>
                <a
                  href={contact.href}
                  target={contact.href.startsWith("http") ? "_blank" : undefined}
                  rel={contact.href.startsWith("http") ? "noreferrer" : undefined}
                  onClick={() => playClick(560)}
                  class="pixel-btn pixel-btn-secondary !flex !w-full !justify-between !px-4 !py-3 text-left"
                >
                  <div class="min-w-0">
                    <div class="font-pixel text-[11px] uppercase tracking-wider text-[var(--muted)]">
                      {contact.index} · {contact.label}
                    </div>
                    <div class="truncate font-sans text-sm font-semibold text-[var(--ink)]">
                      {contact.value}
                    </div>
                  </div>
                  <span
                    class="font-pixel text-base text-[var(--accent)]"
                    aria-hidden="true"
                  >
                    ↗
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <div class="mt-8 flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-[var(--line)] pt-5 font-pixel text-xs text-[var(--muted)]">
            <span>© 2026 Rizki Dzulfikar Al-Qatiri</span>
            <span>Dibuat dengan tenang di Garut</span>
            <a
              href="#babak-1"
              onClick={() => playClick(620)}
              class="font-semibold text-[var(--ink)] no-underline hover:text-[var(--accent)]"
            >
              Kembali ke atas ↑
            </a>
          </div>
        </div>
      </footer>
    );
  },
});
