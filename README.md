# Website Company Profile & CRM-lite PT Indo Buana Berkah

Capstone Kelompok 6, Sistem Informasi Telkom University 2026/2027.

Website publik untuk calon klien B2B (profil, produk kartu dan chip, layanan TI, pengajuan kebutuhan, cek status tiket) dan CRM-lite internal untuk staf (prospek, skor prioritas, SLA, pipeline).

## Struktur folder

```
project-capstone/
├── frontend/   Tampilan web (React + Vite)
├── backend/    Server API, database PostgreSQL, email (Node.js + Express)
└── docs/       Dokumen project
```

### `docs/`

| File | Isi |
|---|---|
| `PRD.md` | Kebutuhan produk: pengguna, halaman, fitur (FR), non-fungsional (NFR), aturan skor dan SLA, kriteria uji |
| `API.md` | Kontrak API antara frontend dan backend |
| `DATABASE.md` | Skema PostgreSQL: tabel, relasi (ERD), view, dan cara migrasi |
| `DESIGN.md` | Arah visual: warna, font, tata letak 12 kolom, pola section, gerak |
| `design-references/` | Palet warna, kredit foto, dan sumber logo mitra (`photo-credits.md`) |

### `frontend/src/`

```
src/
├── design-system/        Semua tampilan dasar diambil dari sini
│   ├── tokens/           Nilai desain: colors, typography, spacing, radius, elevation, z-index, motion (css + js), layout, breakpoints
│   ├── global-styles/    reset.css dan global.css
│   ├── animation/        gsapRuntime.js (GSAP + ScrollTrigger terdaftar sekali) dan useScrollAnimation.js
│   ├── hooks/            useBodyScrollLock.js (kunci scroll saat menu atau dialog terbuka)
│   ├── components/       Satu folder per komponen: dasar (Button/, TextField/, Card/, ...), tata letak
│   │                     (Section/, Container/, Grid/, Stack/, SectionHeading/), pola section (HomeHero/,
│   │                     PageHero/, MediaSplit/, NumberedList/, Accordion/, PartnerLogoMarquee/, CallToActionBand/,
│   │                     SiteHeader/ (mega menu + kapsul), SiteFooter/, ...),
│   │                     dan gerak (ScrollReveal/, SplitHeading/, CountUp/, PageTransition/)
│   ├── index.js          Pintu ekspor semua komponen
│   └── styles.css        Pintu masuk semua token dan style global
├── pages/                Satu folder per halaman (home/, about/, products/, services/, staff-login/,
│                         design-system/, not-found/); bagian halaman di sections/
├── features/             Fitur lintas halaman (inquiry-form/, ticket-status/, company-contact/)
├── layouts/              Kerangka halaman (header + footer)
├── content/              Teks dan data konten halaman
├── hooks/                Hook React yang dipakai bersama
├── App.jsx               Daftar route
└── main.jsx              Titik awal aplikasi
```

Gambar dan logo ada di `frontend/public/` (`brand/`, `images/<kategori>/`, logo mitra di `images/partners/`).

### `backend/`

```
backend/
├── server.js     Rute API, autentikasi, keamanan
├── database.js   Koneksi PostgreSQL dan migrasi
├── lib.js        Kueri CRM, skor prioritas, SLA, email
├── db/           migrations/ (skema SQL) dan seeds/ (akun demo via psql)
├── scripts/      test.js, db-migrate.js, seed-demo.js, seed-extra.js, user-add.js
├── public/       Tampilan HTML lama (akan digantikan frontend React)
└── README.md     Detail menjalankan dan memasang backend
```

## Menjalankan

Butuh Node.js 22.13 atau lebih baru dan PostgreSQL 14 atau lebih baru.

```bash
# Database (sekali saja)
createdb ibb

# Backend (http://localhost:3000)
cd backend
npm install
export DATABASE_URL=postgres://postgres@localhost:5432/ibb
npm start            # menjalankan migrasi otomatis lalu server

# Frontend (http://localhost:5173), di terminal lain
cd frontend
npm install
npm run dev
```

Frontend meneruskan semua request `/api` ke backend di port 3000. Katalog design system bisa dilihat di `http://localhost:5173/design-system`.

Tes backend: `cd backend && npm test` (membuat database uji sementara di server PostgreSQL yang sama lalu menghapusnya).

Akun untuk login dan isi file `.env` (dibuat sendiri, tidak ada di repo) dijelaskan di [`backend/README.md`](backend/README.md).

## Aturan singkat

- **Penamaan:** nama file dan folder menjelaskan isinya. Komponen `PascalCase.jsx` (`Button.jsx`), hook `useNamaHal.js`, folder `kebab-case`. Hindari nama generik seperti `utils.js`, `helpers.js`, `misc/`, `final`, `v2`.
- **Design system:** halaman hanya merangkai komponen dari `design-system/`. Warna, ukuran, jarak, dan durasi selalu diambil dari `tokens/`, tidak ditulis langsung. Ubah token untuk mengubah seluruh aplikasi.
- **Tata letak:** setiap section = `Section` > `Container` > `Stack gap="heading"` berisi `SectionHeading` lalu isi; kolom memakai preset `Grid` (12 kolom), bukan grid buatan sendiri.
- **Gerak:** animasi scroll memakai GSAP lewat komponen design system (`ScrollReveal`, `SplitHeading`, `CountUp`, `ParallaxImage`); komponen baru memakai hook `design-system/animation/useScrollAnimation.js`; durasi dan easing dari `tokens/motion.js`. Semua berhenti saat pengguna memilih reduced motion.
- **Breakpoint CSS:** tulis `@media (--viewport-md)` atau `(--viewport-lg)`; nilainya ada di `tokens/breakpoints.css`.
- **API:** perubahan bentuk request/response ditulis dulu di `docs/API.md`, baru diubah di kode.
- **Bahasa:** teks antarmuka Bahasa Indonesia; nama variabel dan fungsi boleh Bahasa Inggris.
