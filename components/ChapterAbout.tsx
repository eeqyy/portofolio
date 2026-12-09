import { defineComponent } from "vue";
import { EXPLORATIONS } from "~/data/portfolio";

export default defineComponent({
  name: "ChapterAbout",
  props: {
    isNight: { type: Boolean, required: true },
  },
  setup(props) {
    return () => (
      <section
        id="babak-3"
        aria-labelledby="about-title"
        class="relative mx-auto max-w-[1120px] px-4 py-16 sm:px-6 sm:py-24"
      >
        <div class="grid grid-cols-1 gap-7 lg:grid-cols-12">
          {/* Left column: Real user photo inside cozy pixel frame + keeper stats */}
          <div
            data-reveal
            class="pixel-reveal pixel-box flex flex-col justify-between p-6 lg:col-span-5"
          >
            <div>
              <span class="font-pixel text-xs font-semibold uppercase tracking-widest text-[var(--accent-cool)]">
                Babak 03 · Ruang Penjaga Mercusuar
              </span>
              <h2
                id="about-title"
                class="mt-3 font-pixel text-2xl font-bold leading-snug text-[var(--ink)] sm:text-3xl"
              >
                Saya percaya hal yang baik terasa{" "}
                <span class="text-[var(--accent)]">sederhana.</span>
              </h2>

              <figure class="mt-5">
                <div class="relative overflow-hidden border-[3px] border-[var(--border-pixel)] bg-[var(--surface-soft)] shadow-[4px_4px_0_0_var(--shadow-pixel)]">
                  {/* Pixel corner rivets */}
                  <span
                    aria-hidden="true"
                    class="absolute left-2 top-2 z-10 h-2 w-2 border border-[var(--border-pixel)] bg-[var(--accent)]"
                  />
                  <span
                    aria-hidden="true"
                    class="absolute right-2 top-2 z-10 h-2 w-2 border border-[var(--border-pixel)] bg-[var(--accent)]"
                  />
                  <span
                    aria-hidden="true"
                    class="absolute bottom-2 left-2 z-10 h-2 w-2 border border-[var(--border-pixel)] bg-[var(--accent)]"
                  />
                  <span
                    aria-hidden="true"
                    class="absolute bottom-2 right-2 z-10 h-2 w-2 border border-[var(--border-pixel)] bg-[var(--accent)]"
                  />

                  <img
                    src="/profile.jpg"
                    alt="Foto profil Rizki Dzulfikar Al-Qatiri (Eki)"
                    width={732}
                    height={1000}
                    loading="lazy"
                    decoding="async"
                    class="aspect-[4/5] w-full object-cover object-top transition-transform duration-500 hover:scale-[1.03]"
                  />

                  <div class="flex items-center justify-between border-t-[3px] border-[var(--border-pixel)] bg-[var(--surface)] px-3 py-2 font-pixel text-xs">
                    <span class="font-bold text-[var(--ink)]">
                      Rizki Dzulfikar Al-Qatiri
                    </span>
                    <span class="text-[var(--accent-cool)]">
                      {props.isNight ? "☾ Shift Malam" : "☼ Penjaga"}
                    </span>
                  </div>
                </div>
              </figure>
            </div>

            <dl class="mt-6 space-y-2.5 border-t-2 border-dashed border-[var(--line)] pt-4 text-sm">
              <div class="flex items-center justify-between gap-4">
                <dt class="text-[var(--muted)]">Lokasi</dt>
                <dd class="font-pixel font-semibold text-[var(--ink)]">
                  Garut, Jawa Barat
                </dd>
              </div>
              <div class="flex items-center justify-between gap-4">
                <dt class="text-[var(--muted)]">Peran</dt>
                <dd class="font-pixel font-semibold text-[var(--ink)]">
                  Full-Stack & Design
                </dd>
              </div>
              <div class="flex items-center justify-between gap-4">
                <dt class="text-[var(--muted)]">Status</dt>
                <dd class="font-pixel font-semibold text-[var(--accent)]">
                  Terbuka untuk kolaborasi
                </dd>
              </div>
            </dl>
          </div>

          {/* Right column: Narrative + Craft Explorations + Xora Tech */}
          <div class="flex flex-col gap-7 lg:col-span-7">
            <div
              data-reveal
              style={{ "--reveal-delay": "90ms" }}
              class="pixel-reveal pixel-box p-6 sm:p-8"
            >
              <h3 class="font-pixel text-lg font-bold text-[var(--ink)]">
                Tentang Cara Saya Bekerja
              </h3>
              <div class="mt-4 space-y-4 text-base leading-relaxed text-[var(--muted)]">
                <p>
                  Saya adalah full-stack developer asal Garut yang bekerja di
                  persimpangan arsitektur web dan ekspresi visual. Saya menikmati
                  proses membangun produk dari nol—merancang alur pengguna,
                  menulis API yang rapi, menyusun antarmuka, hingga merilisnya.
                </p>
                <p>
                  Di luar layar, saya menjaga ritme kreatif lewat gitar,
                  menggambar, desain visual, menulis, dan membaca. Kebiasaan itu
                  banyak memengaruhi cara saya menjaga halaman web agar terasa
                  tenang, hangat, dan tidak terburu-buru.
                </p>
              </div>

              <div class="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {EXPLORATIONS.map((item) => (
                  <div
                    key={item.title}
                    class="border-2 border-[var(--border-pixel)] bg-[var(--surface-soft)] p-3.5"
                  >
                    <p class="font-pixel text-sm font-bold text-[var(--ink)]">
                      {item.title}
                    </p>
                    <p class="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div
              data-reveal
              style={{ "--reveal-delay": "170ms" }}
              class="pixel-reveal pixel-box bg-[var(--surface-soft)] p-6 sm:p-8"
            >
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="font-pixel text-xs font-semibold uppercase tracking-widest text-[var(--accent-cool)]">
                  Sebuah Visi Kecil · Studio & Kolaborasi
                </span>
                <span class="border-2 border-[var(--border-pixel)] bg-[var(--surface)] px-2 py-0.5 font-pixel text-xs text-[var(--ink)]">
                  Untuk UMKM
                </span>
              </div>
              <h3 class="mt-3 font-pixel text-2xl font-bold text-[var(--ink)] sm:text-3xl">
                Xora <span class="text-[var(--accent)]">Tech</span>
              </h3>
              <p class="mt-2 text-base leading-relaxed text-[var(--muted)]">
                Membuat kebutuhan digital yang baik terasa lebih dekat bagi
                UMKM—ruang kolaborasi untuk pengembangan web, desain grafis, dan
                identitas visual dengan pendekatan yang ramah dan terjangkau.
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  },
});
