# Rizki Dzulfikar Al-Qatiri — Portfolio

Portofolio pribadi bertema **Cozy Pixel Art** dengan dunia mercusuar pesisir
yang berubah dari siang ke malam, lengkap dengan parallax berlapis, maskot
interaktif **Eqy**, galeri proyek horizontal, dan efek suara retro Web Audio
API. Dibangun dengan Nuxt 3 (SSR) + Vue TSX dan siap dideploy ke Vercel,
Netlify, atau Node server.

Live: [portofolio-bice-mu-50.vercel.app](https://portofolio-bice-mu-50.vercel.app)

## Tech stack

- **Nuxt 3.21** + Vue 3.5 (TSX) + TypeScript
- **Tailwind CSS 3.4** (`@nuxtjs/tailwindcss`)
- **Canvas 2D & SVG Integer Grid (`crispEdges`)** untuk mercusuar, sorotan 360°, kunang-kunang, burung camar, dan awan interaktif
- **Web Audio API** (`composables/useRetroAudio.ts`) untuk efek suara retro tanpa file eksternal
- **@nuxtjs/google-fonts** — Pixelify Sans, Plus Jakarta Sans
- **Nitro** — SSR node-server, Vercel, dan Netlify

## Menjalankan secara lokal

Node.js 22 LTS direkomendasikan (minimum 20).

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`.

```bash
npm run typecheck   # vue-tsc / Nuxt type check
npm run build       # build production ke .output
npm run preview     # preview hasil build
npm run generate    # opsi static generate
```

## Environment

| Variable | Contoh | Fungsi |
| --- | --- | --- |
| `NUXT_PUBLIC_SITE_URL` | `https://domain-kamu.com` | Canonical, `og:url`, dan URL absolut `og:image` |

Nilai default di `nuxt.config.ts` adalah
`https://portofolio-bice-mu-50.vercel.app`. Ganti dengan domain produksi sebelum
build. `NUXT_PUBLIC_SITE_URL` dibaca saat build, jadi set juga di environment
hosting lalu redeploy.

## Push ke GitHub (eeqyy)

Buat repository kosong bernama `portofolio` di GitHub (tanpa README), lalu dari
root folder proyek:

```bash
git init
git add .
git commit -m "chore: prepare portfolio for deployment"
git branch -M main
git remote add origin https://github.com/eeqyy/portofolio.git
git push -u origin main
```

Jika remote sudah ada, gunakan `git remote set-url origin ...` sebelum push.
Ganti `portofolio` jika nama repository berbeda. Jika folder ini masih berada di
dalam repo induk, jadikan folder proyek sebagai repository terpisah dan push
repo tersebut, bukan repo induk.

## Deployment

### Vercel — SSR (direkomendasikan)

1. Push repo ke GitHub (lihat bagian sebelumnya).
2. Di Vercel: **Add New → Project → Continue with GitHub**, hubungkan akun
   `eeqyy`, lalu import repository `portofolio` dengan root directory `./`.
   Framework terdeteksi sebagai **Nuxt.js**; `vercel.json` sudah menyetel build
   command `npm run build`.
3. Tambahkan environment variable `NUXT_PUBLIC_SITE_URL` untuk Production dan
   Preview.
4. Deploy. Vercel memakai Nitro preset Vercel secara otomatis.
5. Setelah menambah custom domain, perbarui `NUXT_PUBLIC_SITE_URL` dan redeploy
   agar canonical/OG image memakai domain final.

### Netlify — SSR

1. Di Netlify: **Add new site → Import an existing project → GitHub**,
   hubungkan akun `eeqyy`, lalu pilih repository `portofolio`.
2. `netlify.toml` sudah mengatur build `npm run build`, publish `dist`,
   Node 22, dan `NITRO_PRESET=netlify`.
3. Tambahkan `NUXT_PUBLIC_SITE_URL` di Site configuration → Environment
   variables.
4. Deploy. Tidak perlu redirect SPA karena halaman dirender SSR.

### Node server / VPS

```bash
npm ci
NUXT_PUBLIC_SITE_URL=https://domain-kamu.com npm run build
PORT=3000 HOST=0.0.0.0 node .output/server/index.mjs
```

Gunakan process manager (PM2/systemd) dan reverse proxy (Nginx/Caddy) untuk
TLS. Environment runtime tidak mengubah meta yang sudah dibangun, jadi set
domain produksi saat build.

### Opsi static

Jika hosting tidak mendukung Node:

```bash
npm run generate
```

Deploy isi `.output/public`. Untuk situs satu halaman, arahkan fallback
`/*` ke `/200.html` (atau `/index.html`) di hosting. Jika memakai Netlify,
ubah `netlify.toml` menjadi command `npm run generate`, publish
`.output/public`, lalu tambahkan redirect tersebut. Mode ini kehilangan SSR
runtime, tetapi metadata dan halaman utama tetap diprerender.

### Checklist setelah deploy

- [ ] `NUXT_PUBLIC_SITE_URL` sudah berisi domain final.
- [ ] `https://domain-kamu.com/og-image.jpg` dapat diakses (200).
- [ ] Cek preview di Facebook Sharing Debugger, LinkedIn Post Inspector, dan
      X Card Validator.
- [ ] Cek `/robots.txt`, canonical, dan JSON-LD di source halaman.

## SEO & metadata

Head metadata diatur di `nuxt.config.ts`: title, description, canonical,
Open Graph, Twitter/X card, theme color, dan JSON-LD `Person`.
Gambar pratinjau sosial ada di `public/og-image.jpg` (1200×630). Ganti file ini
jika desain hero berubah.

## Struktur proyek

```text
assets/css/main.css              Token warna siang/malam, pixel-box, reduced motion
components/
  ChapterHero.tsx                Babak 01: dialog RPG pembuka & story beats
  ChapterProjects.tsx            Babak 02: horizontal scroll studi kasus proyek
  ChapterAbout.tsx               Babak 03: profil penjaga & visi Xora Tech
  ChapterContact.tsx             Babak 04: footer & kanal sinyal/kontak
  Navbar.tsx                     Navigasi, toggle siang/malam, & toggle SFX
  PixelArtAssets.tsx             Sprite SVG integer-grid (mercusuar, awan, rumput)
  PixelCursor.tsx                Kursor piksel kontekstual & trail partikel
  PixelMascot.tsx                Maskot rubah Eqy dengan dialog & reaksi kursor
  PixelScene.tsx                 Latar parallax, fisika awan, beam 360°, kunang-kunang
  StoryProgress.tsx              Progress bar & penunjuk babak mengambang
composables/
  useRetroAudio.ts               Synthesizer SFX Web Audio API
  useReveal.ts                   IntersectionObserver scroll reveal
  useSceneInteraction.ts         Shared state interaksi kursor, langit, & mercusuar
  useSmoothScroll.ts             Smooth scroll lerp (0.06) via requestAnimationFrame
data/portfolio.ts                Data babak, studi kasus proyek, eksplorasi, & kontak
layouts/default.vue
pages/index.tsx                  Halaman utama yang merangkai seluruh babak
public/profile.jpg               Foto profil penjaga mercusuar
public/og-image.jpg              Gambar pratinjau Open Graph
nuxt.config.ts                   Modul, SEO/OG, JSON-LD, runtimeConfig
vercel.json
netlify.toml
```

## Catatan implementasi

- Seluruh ilustrasi piksel di `PixelArtAssets.tsx` memakai SVG integer-grid
  dengan `shape-rendering="crispEdges"`, dipadukan dengan `<canvas>` ber-
  `imageSmoothingEnabled = false`.
- Saat Mode Siang, klik pada mercusuar memicu squash/stretch, bendera berkibar
  lebih cepat, kilau jendela, dan burung camar piksel; saat Mode Malam, klik
  mercusuar mengunci sorotan lampu ke arah kursor & memicu bintang jatuh, dan
  ~40% kunang-kunang mengorbit kursor (serta menyebar saat diklik).
- `prefers-reduced-motion` menonaktifkan animasi berat, smooth-scroll lerp,
  dan custom pixel cursor secara otomatis.

## Kontak & sosial

- Email: [eqy.dev@gmail.com](mailto:eqy.dev@gmail.com)
- GitHub: [github.com/eeqyy](https://github.com/eeqyy)
- LinkedIn: [Rizki Dzulfikar Al-Qatiri](https://www.linkedin.com/search/results/people/?keywords=Rizki%20Dzulfikar%20Al-Qatiri)
- Substack: [substack.com/@eeqyy](https://substack.com/@eeqyy)
- Instagram: [@eqyzcba](https://instagram.com/eqyzcba)
- TikTok: [@rizkyzfak](https://tiktok.com/@rizkyzfak)
- Facebook: [Rizki Dzulfikar](https://www.facebook.com/search/top?q=Rizki%20Dzulfikar)
