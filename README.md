# Teras — Pengelola Tugas & Jadwal Kuliah

> **Jadwal rapi, tugas terkendali, kuliah lebih tenang.**

**Teras** adalah aplikasi web antarmuka (UI) pengelolaan tugas kuliah, jadwal harian, kalender akademik, dan jurnal refleksi untuk mahasiswa. Proyek ini dirancang sebagai studi kasus UI/UX portofolio dengan pendekatan desain yang tenang, kontras tinggi, dan mudah dipindai mata.

---

## Fitur Utama

- **Halaman Masuk & Registrasi** — Tampilan split-screen editorial dengan validasi form dan toggle tampilkan kata sandi.
- **Ringkasan (Dashboard)** — Hierarki informasi asimetris yang menampilkan progres penyelesaian tugas, agenda terdekat hari ini, daftar tugas dengan filter tab (`Semua`, `Aktif`, `Selesai`), pencarian, filter tingkat kesulitan, serta konfirmasi sebelum menghapus.
- **Tambah Tugas** — Formulir terstruktur dengan pilihan mata kuliah (`Bits UI Select`), tingkat kesulitan (`Mudah`, `Sedang`, `Sulit`), tanggal tenggat, dan pratinjau kartu tugas secara langsung.
- **Jadwal Harian** — Navigasi 7 hari, pemilih tanggal, daftar jadwal kronologis lengkap dengan durasi & lokasi, serta modal tambah kegiatan (`Bits UI Dialog`).
- **Kalender Akademik** — Tampilan bulanan dengan indikator warna untuk tenggat tugas dan jadwal harian, disertai panel detail tanggal yang mendukung centang tugas langsung.
- **Jurnal Harian & Ekspor Word** — Catat refleksi harian berdasarkan kondisi (*mood*), filter entri, baca tampilan penuh, dan ekspor catatan ke berkas Microsoft Word (`.doc`).
- **Mode Terang & Gelap** — Pergantian tema secara instan menggunakan `Bits UI Switch` dengan penyimpanan otomatis di `localStorage`.

---

## Tech Stack

- **Framework:** [SvelteKit](https://svelte.dev/docs/kit) (Svelte 5 Runes)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
- **UI Primitives:** [Bits UI](https://bits-ui.com/) (`Dialog`, `AlertDialog`, `Tabs`, `Select`, `Checkbox`, `Switch`)
- **Ikon:** [Lucide Icons (`@lucide/svelte`)](https://lucide.dev/)
- **Bahasa:** TypeScript
- **Build Tool & Package Manager:** Vite & pnpm

---

## Sistem Desain

| Elemen | Nilai |
| :--- | :--- |
| Latar Utama (Light / Dark) | `#F7F6F3` / `#141413` |
| Permukaan Kartu (Light / Dark) | `#FFFFFF` / `#1D1C1A` |
| Teks Utama (Light / Dark) | `#1C1917` / `#F2F0EB` |
| Aksen Utama | `#0F5132` (Hover `#0B3D26`) |
| Font Heading & Body | `Plus Jakarta Sans` & `Inter` (`15px`, `line-height: 1.5`) |
| Font Waktu & Angka | `JetBrains Mono` |

---

## Cara Menjalankan Secara Lokal

Pastikan **Node.js** (v20+) dan **pnpm** sudah terinstal di perangkatmu.

```bash
# 1. Clone repository
git clone https://github.com/Faurel30/TERAS-task-management.git
cd TERAS-task-management

# 2. Instal dependensi
pnpm install

# 3. Jalankan development server
pnpm run dev
```

Aplikasi akan berjalan secara default di `http://localhost:8443/`.

### Perintah Lainnya

```bash
# Pengecekan tipe & sintaks Svelte
pnpm run check

# Build untuk produksi
pnpm run build

# Pratinjau hasil build
pnpm run preview
```

---

## Struktur Folder

```text
src/
├── app.css                         # Konfigurasi Tailwind v4 & token desain
├── app.html                        # Template HTML & Google Fonts
├── lib/
│   ├── components/
│   │   ├── AppShell.svelte         # Sidebar desktop, drawer mobile & layout utama
│   │   └── ToastContainer.svelte   # Notifikasi aksi mengambang
│   └── stores/
│       └── app.svelte.ts           # State global Svelte 5 Runes + localStorage
└── routes/
    ├── +page.svelte                # Halaman Masuk (Landing)
    ├── register/+page.svelte       # Halaman Daftar Akun
    └── (app)/
        ├── +layout.svelte          # Layout terproteksi AppShell
        ├── dashboard/+page.svelte  # Ringkasan & Daftar Tugas
        ├── add-task/+page.svelte   # Form Tambah Tugas + Pratinjau
        ├── schedule/+page.svelte   # Jadwal Harian
        ├── calendar/+page.svelte   # Kalender Bulanan
        └── journal/+page.svelte    # Jurnal Harian & Ekspor Word
```

---

## Catatan

Proyek ini berfokus pada sisi **frontend / UI**. Seluruh data contoh dan perubahan yang kamu buat disimpan secara lokal di browser (`localStorage`) sehingga tidak memerlukan konfigurasi backend atau database untuk mencobanya.
