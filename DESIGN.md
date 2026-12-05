# DESIGN.md: Teras (Pengelola Tugas & Jadwal Kuliah)

Dokumen ini menjadi sumber arah desain (design direction) untuk **Teras**. Semua keputusan visual, tata letak, tipografi, dan interaksi merujuk ke dokumen ini dan disaring dengan aturan di `.agents/skills/antislop/SKILL.md`.

---

## 1. Identitas & Karakter Produk

- **Produk:** Teras, aplikasi web pengelolaan tugas kuliah, jadwal harian, kalender akademik, dan jurnal refleksi.
- **Audiens:** Mahasiswa Indonesia yang perlu memantau tenggat tugas, mengatur jam belajar, dan menulis evaluasi harian tanpa distraksi visual.
- **Kepribadian & Suasana:** Tenang seperti meja belajar pagi hari, rapi seperti buku agenda cetak (warm editorial paper), jujur, dan fokus pada keterbacaan.
- **Posisi Anti-Klon (R-30):** Teras tidak meniru Notion (putih dingin bergaya dokumen blok), Linear (gelap futuristik bernuansa alat developer), atau dashboard SaaS generik penuh kartu metrik seragam.

---

## 2. Antislop Dials & Design Read

`Dial: ENERGY 1 / RHYTHM 2 / MOTION 1`

- **ENERGY 1 (Calm):** Mahasiswa membuka Teras saat mengatur tenggat yang padat. Antarmuka harus menenangkan, berkontras jelas, dan tidak berebut perhatian.
- **RHYTHM 2 (Balanced):** Struktur shell dan navigasi konsisten untuk pemakaian harian, tetapi komposisi konten dibuat asimetris sesuai prioritas (misalnya strip ringkasan 7:5 dan grid kerja 8:4) agar tidak monoton.
- **MOTION 1 (Fungsional & Ringan):** Hanya menggunakan hover state, transisi warna cepat, dan pergerakan fungsional kecil (seperti `fade` singkat atau `flip` urutan daftar) yang otomatis berhenti saat `prefers-reduced-motion: reduce` aktif.

**Design Read:**
> Reading this as: student task and schedule web app for university students, in a warm editorial paper style, dial ENERGY 1 / RHYTHM 2 / MOTION 1.

---

## 3. Liveliness Levers (Menghindari "Sterile Default")

Agar tampilan yang tenang tidak jatuh menjadi desain datar tanpa karakter:

1. **Satu Titik Fokus per Layar:**
   - **Masuk (`/`):** Panel formulir masuk di kanan, ditopang panel editorial gelap di kiri sebagai jangkar konteks.
   - **Ringkasan (`/dashboard`):** Daftar Tugas Kuliah (8/12) dengan strip Progres Penyelesaian Tugas sebagai ringkasan atas.
   - **Tambah Tugas (`/add-task`):** Formulir tugas (7/12) berdampingan dengan pratinjau langsung (5/12).
   - **Jadwal Harian (`/schedule`):** Garis waktu kronologis kegiatan pada tanggal terpilih.
   - **Kalender (`/calendar`):** Grid bulanan (8/12) dengan panel detail tanggal (4/12).
   - **Jurnal (`/journal`):** Deretan kartu refleksi harian dalam kolom baca terfokus (`max-w-4xl`).
2. **Satu Aksen yang Disengaja:** Hijau Hutan Akademik (`#0F5132` di mode terang, `#75D1A1` di mode gelap) hanya dipakai pada aksi utama, status aktif, dan indikator progres.
3. **Motif Identitas Teras:**
   - Permukaan kertas hangat (`#F7F6F3`) berpadu dengan tinta arang (`#1C1917`) dan garis pembatas tipis (`1px`) yang membagi ruang layaknya kolom buku agenda.
   - Semua waktu, tanggal, dan rasio progres memakai angka monospaced tabular (`JetBrains Mono`, `tabular-nums`) agar mudah dipindai secara vertikal.
4. **Whitespace sebagai Struktur:** Jarak antar bagian (`space-y-8`, `gap-8`, `p-6`) dan garis pemisah tipis menjadi pembentuk ritme utama, bukan bayangan tebal atau warna latar berganti-ganti.

---

## 4. Sistem Warna (R-25, R-29, R-21, R-34)

Palet dibatasi pada netral hangat + 1 aksen utama + warna semantik status yang hanya muncul saat ada makna fungsional.

### Netral Utama

| Peran | Mode Terang (Default) | Mode Gelap | Penggunaan |
| :--- | :--- | :--- | :--- |
| Canvas (Latar) | `#F7F6F3` | `#141413` | Latar belakang utama halaman |
| Surface (Kartu) | `#FFFFFF` | `#1D1C1A` | Permukaan kartu, modal, input |
| Sidebar Surface | `#FFFFFF` | `#1A1917` | Panel navigasi samping & mobile header |
| Ink (Teks Utama) | `#1C1917` | `#F2F0EB` | Judul, teks utama, angka penting |
| Ink Muted | `#57534E` | `#A8A29E` | Label sekunder, keterangan, metadata |
| Line (Garis) | `#E5E2DC` / `#D6D3CD` | `#2E2C28` / `#3A3834` | Pembatas kartu, divider, border input |

### Aksen & Semantik Status

| Peran | Mode Terang | Mode Gelap | Aturan Pemakaian |
| :--- | :--- | :--- | :--- |
| Brand Accent | `#0F5132` (hover `#0B3D26`) | `#0F5132` (teks `#75D1A1`) | Tombol primer, item navigasi aktif, progress bar |
| Brand Soft | `#ECF4EF` | `#192B22` | Latar status aktif navigasi & penanda hari ini |
| Status Mudah | `#0F5132` | `#75D1A1` | Indikator kesulitan "Mudah" |
| Status Sedang | `#B54708` | `#FBBF24` | Indikator kesulitan "Sedang" |
| Status Sulit / Bahaya | `#B42318` | `#F87171` | Indikator "Sulit", tenggat mendesak, aksi hapus, error |

### Aturan Kontras & Tema

- Semua teks wajib memenuhi kontras WCAG AA (minimal `4.5:1` teks normal, `3:1` teks besar >= 18px) di mode terang maupun gelap.
- Mode terang adalah default karena sesuai dengan karakter kertas baca. Mode gelap tersedia penuh lewat toggle Switch (`Bits UI`) dan disimpan di `localStorage`.

---

## 5. Sistem Tipografi (R-06)

| Peran | Typeface | Bobot & Skala | Alasan Pemilihan |
| :--- | :--- | :--- | :--- |
| Heading (`h1`-`h4`) | `Plus Jakarta Sans` | `600`, `700`, `800` (`letter-spacing: -0.02em`) | Geometris, bersih, dan punya karakter modern yang akrab untuk produk pendidikan Indonesia |
| Body & UI | `Inter` | `400`, `500`, `600` (base `15px`, `line-height: 1.5`) | Dipilih secara sadar untuk keterbacaan tinggi pada teks panjang (deskripsi tugas & jurnal) |
| Data & Waktu | `JetBrains Mono` | `400`, `500` (`tabular-nums`) | Khusus untuk jam (`09:00`), tanggal, dan penghitung agar sejajar vertikal; dilarang untuk heading besar |

- Hindari penggunaan label `UPPERCASE` dengan tracking lebar secara berlebihan; pakai hanya bila benar-benar menjadi penanda kelompok kecil yang terukur.

---

## 6. Tata Letak, Radius & Elevasi (R-05, R-11, R-12, R-10, R-13)

- **Shell Aplikasi:** Sidebar kiri tetap `256px` (`w-64`) di desktop (`lg+`), berubah menjadi top bar + drawer kanan (`Bits UI Dialog`) di layar kecil. Area konten utama dibatasi `max-w-6xl` (`max-w-4xl` untuk halaman fokus baca seperti Jadwal dan Jurnal).
- **Komposisi Asimetris:** Gunakan pembagian kolom berbasis hierarki isi (`7:5`, `8:4`, `7:5` form + preview), hindari baris 4 kartu metrik seragam atau bento grid dekoratif.
- **Skala Border Radius (R-11):**
  - `8px` (`rounded-lg`): Permukaan kartu utama (`.surface-card`) dan dialog/modal.
  - `6px` (`rounded-md`): Tombol, input, select, item navigasi, dan tab container.
  - `4px` (`rounded`): Checkbox, tab aktif internal, tombol filter kecil.
  - `rounded-full`: Hanya untuk titik indikator status (`w-1.5 h-1.5` / `w-2 h-2`) dan switch thumb. Dilarang menjadikan tombol atau kartu berbentuk pill.
- **Elevasi & Shadow (R-12):** Kartu biasa datar dengan garis `1px` tanpa shadow. Shadow (`shadow-lg` / `shadow-xl`) hanya untuk elemen melayang (Select dropdown, Dialog, AlertDialog, Toast) sebagai penanda lapisan.
- **Glassmorphism & Glow (R-10, R-13):** Tidak digunakan (0 elemen) karena bertentangan dengan karakter kertas editorial yang bersih.

---

## 7. Ikon, Copywriting & Konten (R-02, R-04, R-08, R-09, R-15, R-16, R-38)

- **Bahasa & Nada:** Bahasa Indonesia yang alami, langsung, dan suportif untuk mahasiswa.
- **Larangan Em Dash (R-02):** Dilarang menggunakan karakter em dash di seluruh UI, judul halaman (`<title>`), placeholder, footer, maupun berkas ekspor Word. Gunakan tanda koma, titik dua, titik tengah (`·`), atau tanda hubung biasa (`-`).
- **CTA Spesifik (R-15):** Gunakan label aksi yang menjelaskan hasil ("Masuk", "Daftar dan Masuk", "Tambah Tugas", "Simpan Jadwal", "Ekspor ke Word (.doc)"), bukan CTA generik.
- **Tanpa Buzzword (R-16):** Hindari istilah pemasaran generik (misalnya "AI Powered", "Revolusioner", "Seamless").
- **Ikon (R-04):** Menggunakan `@lucide/svelte` secara hemat hanya untuk fungsi navigasi dan tombol aksi (`Plus`, `Search`, `Trash2`, `Download`, `Moon`, `Sun`). Tidak memakai ikon dekoratif (sparkle, bintang, petir) di kartu fitur.
- **Badge (R-09):** Tidak memakai capsule badge dekoratif. Status kesulitan ditampilkan sebagai teks kecil dengan titik warna fungsional.
- **Data Jujur (R-17, R-38):** Seluruh ringkasan angka dihitung dari data nyata di store lokal. Tidak ada angka klaim pengguna atau testimoni fiktif.

---

## 8. Interaksi, State & Aksesibilitas (R-03, R-26, R-27, R-32, R-39)

- **Kontrol Native & Semantik:** Aksi memakai `<button type="button|submit">`, navigasi memakai `<a href>`, komponen kompleks memakai `Bits UI` (`Dialog`, `AlertDialog`, `Tabs`, `Select`, `Checkbox`, `Switch`).
- **Affordance & Fokus Keyboard (R-32, R-39):**
  - Semua elemen interaktif aktif memiliki `cursor: pointer` di base CSS, dan status hover/active/disabled yang jelas.
  - Dilarang menghapus outline fokus (`focus:outline-none`) tanpa menggantinya dengan indikator fokus yang jelas (`focus-visible:ring-2 focus-visible:ring-[#0F5132] focus-visible:ring-offset-2`).
  - Semua dialog bisa ditutup dengan tombol `Escape`; semua tombol ikon punya `aria-label`.
- **Responsif & Target Sentuh Mobile (R-03):** Tidak ada overflow horizontal; tombol interaktif dan kontrol ikon di mobile memiliki area sentuh minimal `44px x 44px`.
- **Kelengkapan State (R-27):** Setiap halaman data wajib memiliki empty state yang jelas dengan aksi lanjut (CTA), validasi form yang terlihat saat error, serta dialog konfirmasi sebelum menghapus data.

---

## 9. Catatan Keputusan Utama (R-31)

| Aspek | Keputusan | Alasan Satu Baris |
| :--- | :--- | :--- |
| Palet Warna | Kertas hangat `#F7F6F3` + tinta `#1C1917` + aksen hijau `#0F5132` | Menjaga ketenangan mata saat dipakai belajar lama sekaligus memberi satu titik aksen yang tegas. |
| Tipografi | `Plus Jakarta Sans` + `Inter` + `JetBrains Mono` (khusus data) | Memisahkan suara judul, keterbacaan paragraf panjang, dan presisi angka waktu/tenggat secara fungsional. |
| Tata Letak | Sidebar tetap + grid asimetris (`7:5` dan `8:4`) | Memprioritaskan daftar tugas dan jadwal utama tanpa jatuh ke pola 4 kartu metrik seragam. |
| Permukaan | Kartu datar border `1px`, shadow hanya untuk overlay | Membedakan konten statis dari lapisan interaktif melayang tanpa efek mengambang berlebihan. |
| Radius | Skala bertingkat `8px / 6px / 4px`, tanpa pill menyeluruh | Menjaga struktur editorial yang rapi dan membedakan hierarki wadah dengan kontrol kecil. |
| Tema | Mode terang default + toggle mode gelap penuh | Mode terang mencerminkan kertas baca, sedangkan mode gelap mendukung sesi belajar malam mahasiswa. |
| Motion | `MOTION 1` (transisi singkat + hormati `reduced-motion`) | Memberi umpan balik perubahan state tanpa memperlambat alur kerja harian mahasiswa. |
