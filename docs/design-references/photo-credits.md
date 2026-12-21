# Kredit Foto dan Logo

## Foto stok

Semua foto di bawah adalah **foto stok sementara** sampai PT Indo Buana Berkah menyediakan foto asli (kantor, tim, proyek). Ganti file dengan nama yang sama untuk memperbarui situs.

Lisensi: [Unsplash License](https://unsplash.com/license). Bebas dipakai untuk komersial dan nonkomersial tanpa izin; atribusi tidak wajib tetapi dicatat di sini. Semua diunduh dari `images.unsplash.com` (bukan Unsplash+), dikompres ke WebP lebar 1600 px.

| File di `frontend/public/images/` | Dipakai di | Sumber | Fotografer |
|---|---|---|---|
| `hero/jakarta-night-aerial.webp` | Hero beranda | https://unsplash.com/photos/an-aerial-view-of-a-city-at-night-KvMw3jKXNZE | Afif Ramdhasuma (@javaistan) |
| `services/software-code-laptop.webp` | Layanan: Pengembangan Perangkat Lunak | https://unsplash.com/photos/laptop-screen-displaying-colorful-code-8qEB0fTe9Vw | Mohammad Rahmani (@afgprogrammer) |
| `services/workstation-desk.webp` | Layanan: Pengadaan Hardware & Software | https://unsplash.com/photos/a-desk-with-a-computer-monitor-and-keyboard-on-it-OVbeSXRk_9E | Nikita Kachanovsky (@nkachanovskyyy) |
| `services/server-room-cabinets.webp` | Layanan: IT Infrastructure, hero halaman Layanan | https://unsplash.com/photos/server-room-with-network-cabinets-aWslrFhs1w4 | Taylor Vick (@tvick) |
| `services/iot-circuit-board.webp` | Layanan: Solusi IoT | https://unsplash.com/photos/green-and-black-circuit-board-rZKdS0wI8Ks | Vishnu Mohanan |
| `services/it-team-laptops.webp` | Layanan: IT Professional Staffing | https://unsplash.com/photos/group-of-people-using-laptop-computer-QckxruozjRg | Annie Spratt (@anniespratt) |
| `services/network-patch-panel.webp` | Layanan: Networking & Security | https://unsplash.com/photos/blue-utp-cord-40XgDxBfYXM | Jordan Harrison (@jouwdan) |
| `about/jakarta-skyline-park.webp` | Profil di beranda, hero Tentang Kami | https://unsplash.com/photos/skyscrapers-rise-above-a-green-park-on-a-hazy-day-CQn9bQ17Ers | William Firmansyah (@williamf15) |

Catatan:
- Foto papan sirkuit menampilkan logo kecil Raspberry Pi yang tidak menonjol.
- Foto meja kerja (`workstation-desk.webp`) sangat gelap; logo kecil di laptop tertutup dan monitor nyaris tidak terlihat.
- Foto produk (`images/products/`) berasal dari situs lama tim dan izin pemakaiannya masih perlu dikonfirmasi (DESIGN.md bagian 11).

## Logo mitra

Pemilik menyetujui pengambilan logo dari situs resmi masing-masing mitra (2026-11-30). File asli tidak digambar ulang atau diubah bentuknya. Disimpan di `frontend/public/images/partners/`.

| File | Mitra | Sumber resmi | Catatan |
|---|---|---|---|
| `pnri.png` | PT PNRI (Percetakan Negara Republik Indonesia) | https://pnri.co.id/id/wp-content/uploads/2020/12/cropped-cropped-logo-pnri-bumn-2020-1.png | Header resmi pnri.co.id menggabungkan logo BUMN dan logo PNRI dalam satu file. Hanya bagian logo PNRI (oval kanan, 66 x 43 px) yang dipotong; logo BUMN tidak dipakai. Server pnri.co.id tidak bisa dihubungi dari jaringan pengembang, jadi file diambil dari arsip halaman beranda resminya di Wayback Machine (snapshot 2026-11-21): https://web.archive.org/web/20261121215427/https://pnri.co.id/id/. Resolusi rendah; minta file logo PNRI yang lebih besar bila ada. |
| (tidak ada) | PT Cardsindo Tiga Perkasa | https://www.cardsindo.com/ | Nama ditetapkan user 2026-12-21. Header situs resminya memakai logo Peruri Smart Card (merek induk), bukan logo Cardsindo sendiri, jadi ditampilkan sebagai nama perusahaan. |
| `maha-properti.png` | M-Pro (sementara: PT Maha Properti Indonesia Tbk) | https://mahaproperti.co.id/images/logo-mahaproperti.png (dari https://mahaproperti.co.id/en/) | **Sementara, perlu konfirmasi.** User meminta situs ini dipakai dulu karena situs resmi M-Pro belum pasti. Diperkecil ke 640 px lebar tanpa perubahan bentuk atau warna. |
| `pura-group.png` | PT Pura Barutama (Pura Group) | https://puragroup.com/assets/frontend/svg/pura-group-horizontal-black.svg | Logo merek Pura yang juga dipakai situs unit PT Pura Barutama sendiri (https://puraoffset.com/). SVG resmi 3,1 MB dirender apa adanya ke PNG 666 x 108 px dengan Chrome headless. |
