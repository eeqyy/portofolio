export interface ChapterNavItem {
  id: string;
  number: string;
  shortLabel: string;
  title: string;
}

export interface ProjectCaseStudy {
  id: string;
  index: string;
  title: string;
  category: string;
  image: string;
  problem: string;
  process: string;
  outcome: string;
  stack: string[];
  href: string;
  ctaLabel: string;
}

export interface ContactChannel {
  index: string;
  label: string;
  value: string;
  href: string;
  primary?: boolean;
}

export const CHAPTERS: ChapterNavItem[] = [
  { id: "babak-1", number: "01", shortLabel: "Mercusuar", title: "Mercusuar di Tepi Padang" },
  { id: "babak-2", number: "02", shortLabel: "Karya", title: "Catatan Perjalanan & Karya" },
  { id: "babak-3", number: "03", shortLabel: "Penjaga", title: "Ruang Penjaga Mercusuar" },
  { id: "babak-4", number: "04", shortLabel: "Sinyal", title: "Mengirim Sinyal" },
];

export const PROJECTS: ProjectCaseStudy[] = [
  {
    id: "karamatwangi",
    index: "01",
    title: "Desa Karamatwangi Web App",
    category: "Community Service System · Garut",
    image: "/projects/webdesa.jpg",
    problem:
      "Informasi publik, potensi pertanian, dan profil UMKM Desa Karamatwangi (Cikajang) sebelumnya tersebar dan sulit diakses warga maupun pengunjung luar secara cepat.",
    process:
      "Merancang arsitektur informasi desa yang ramah perangkat mobile, memetakan kategori potensi lokal dengan antarmuka bersih, serta membangun backend Node.js untuk pengelolaan konten.",
    outcome:
      "Portal digital desa terpadu yang mempermudah transparansi layanan publik dan memperkenalkan potensi dataran tinggi Garut secara jelas.",
    stack: ["HTML", "Tailwind CSS", "JavaScript", "Node.js"],
    href: "https://github.com/eeqyy",
    ctaLabel: "Lihat di GitHub",
  },
  {
    id: "scancafe",
    index: "02",
    title: "Cafe Management System",
    category: "Internal Operations & POS",
    image: "/projects/scancafe.jpg",
    problem:
      "Pencatatan pesanan, kontrol stok bahan, dan rekap transaksi kasir kafe kerap rawan selisih ketika dilakukan secara terpisah saat jam sibuk.",
    process:
      "Menyusun alur kerja pegawai dari login hingga dashboard kasir yang minim distraksi, membangun REST API Express untuk sinkronisasi inventaris dan transaksi real-time.",
    outcome:
      "Sistem operasional kafe yang ringan, cepat dipelajari staf baru, dan menjaga kejelasan arus kas serta stok harian.",
    stack: ["Node.js", "Express", "Tailwind CSS", "JavaScript"],
    href: "https://github.com/eeqyy",
    ctaLabel: "Lihat di GitHub",
  },
  {
    id: "xora-edu",
    index: "03",
    title: "Xora — Educational Platform",
    category: "Web Competition Entry · IconFest UNSIL",
    image: "/projects/xoratech.jpg",
    problem:
      "Siswa sering kesulitan mengetahui materi spesifik yang tertinggal (*learning gaps*) karena platform belajar umum hanya memberi skor akhir tanpa pemetaan.",
    process:
      "Merancang pengalaman belajar interaktif dengan visual yang terasa hidup, lalu memadukan alur evaluasi bertahap berbasis analisis *learning gaps* menggunakan Node.js dan Tailwind CSS.",
    outcome:
      "Prototipe aplikasi web edukasi terstruktur untuk kompetisi IconFest UNSIL yang menonjolkan kejelasan alur belajar dan umpan balik personal.",
    stack: ["Tailwind CSS", "Node.js", "JavaScript"],
    href: "https://github.com/eeqyy",
    ctaLabel: "Lihat di GitHub",
  },
];

export const EXPLORATIONS = [
  {
    title: "Interactive Web & Pixel Craft",
    detail: "Kanvas 60fps, parallax responsif, dan mikro-interaksi yang terasa taktil.",
  },
  {
    title: "AI Agentic & Automation",
    detail: "Merangkai alur kerja digital yang lebih cerdas untuk membantu pekerjaan kreatif.",
  },
  {
    title: "Visual & Product Design",
    detail: "Menyatukan arsitektur kode yang rapi dengan storytelling antarmuka yang tenang.",
  },
];

export const CONTACTS: ContactChannel[] = [
  {
    index: "01",
    label: "Email",
    value: "eqy.dev@gmail.com",
    href: "mailto:eqy.dev@gmail.com",
    primary: true,
  },
  {
    index: "02",
    label: "GitHub",
    value: "github.com/eeqyy",
    href: "https://github.com/eeqyy",
  },
  {
    index: "03",
    label: "Substack",
    value: "substack.com/@eeqyy",
    href: "https://substack.com/@eeqyy",
  },
  {
    index: "04",
    label: "Instagram",
    value: "@eqyzcba",
    href: "https://instagram.com/eqyzcba",
  },
  {
    index: "05",
    label: "TikTok",
    value: "@rizkyzfak",
    href: "https://tiktok.com/@rizkyzfak",
  },
];
