# LAPORAN — penyesuaian Jejak Aljabar untuk BETC 2026

Branch kerja: `lomba/betc-2026` (bercabang dari `10f81b0`, sama dengan production saat ini).
(Laporan ini diisi bertahap per fase; ringkasan akhir ada di bagian paling bawah.)

## Fase 2 — tautan eksternal yang ditemukan

Pencarian: semua `http(s)://`, `wa.me`, `instagram`, `target="_blank"`, `window.open`,
`navigator.share`, `mailto:`/`tel:`, `<script src>`/`<link href>`/`@import` ke CDN di kelima halaman,
`sesi-contoh.html`, `sesi.js`, cuplikan bersama, dan sumber gabungan (partA/B/C, head3/engine/tail3).

| # | Temuan | Letak | Penanganan saat `MODE_LOMBA` |
|---|---|---|---|
| 1 | `fetch("https://api.anthropic.com/v1/messages")` — mode model bahasa Budi | `partC.html` (`llmReply`) | Dinonaktifkan: `llmReply` mengembalikan `null`, kunci API diabaikan, kotak "Mesin percakapan" disembunyikan (`.tanpa-lomba`). Budi selalu memakai mesin aturan luring. |
| 2 | `navigator.share({files})` — tombol **Bagikan** kartu hasil ke WhatsApp | `ar-ukur.html` | Tombol tidak pernah tampil; diganti **Salin kode** (`KL2-…`, diawali nama/kelompok dari menu utama) ke clipboard. Panel Guru (Modul 1) mendapat kotak **Baca kode kartu** (`terimaKodeKartu`) — juga bisa ditempel ke kotak bergaris. Unduh kartu (gambar, tetap di perangkat) dipertahankan. |
| 3 | `<a href="blob:…" target="_blank">` — foto kartu di galeri Panel Guru membuka tab baru | `partC.html` (`renderLapangan`) | Foto tetap tampil di galeri, tanpa `href`/`target` (tidak membuka tab baru). |
| 4 | Ajakan "kirim ke grup WhatsApp" di teks (bukan tautan) | `ar-ukur.html` kartu KIRIM + langkah sesi `kirim`; `partB.html` KODE JEJAK dan panel kartu lapangan | Paragraf lama ditandai `.tanpa-lomba`; versi lomba (`.hanya-lomba`) meminta siswa menyalin kode dan menyerahkannya ke guru. Kamus en/zh/ko dilengkapi. |
| 5 | `http://www.w3.org/2000/svg` | `index.html` | Bukan tautan (namespace SVG) — dibiarkan. |

Tidak ditemukan: `wa.me`, Instagram, tautan profil, CDN, Google Fonts, `window.open`. Semua font sudah
memakai font sistem, jadi tidak ada yang perlu di-host lokal.

Pengaman tambahan di `config.js`: klik pada tautan ke domain lain (atau `mailto:`/`tel:`) dibatalkan,
atribut `target` dibuang saat diklik, dan `window.open` ke domain lain mengembalikan `null`.

## Keputusan ambigu yang diambil

1. **Push tag ditolak** proksi git (HTTP 403, juga lewat API). Tag `v-sempurna-2026-12` hanya ada di
   salinan lokal sesi; branch `arsip/versi-sempurna` (komit sama) sudah di-push. Perintah memasang tag
   dari komputer sendiri ada di `ARSIP.md`.
2. **Bila `config.js` hilang**, halaman menganggap mode lomba AKTIF (pilihan paling aman untuk lomba).
3. **Service worker didaftarkan dari `config.js`**, bukan dari tiap halaman — satu tempat untuk lima halaman.
   Strategi: cache dulu, perbarui diam-diam bila ada jaringan (`ignoreSearch`, jadi `?klasik=1` ikut tersaji).
4. **"Kirim ke WhatsApp" diganti kode teks, bukan dihapus**: kartu gambar tetap bisa diunduh (tidak
   meninggalkan media), dan Panel Guru kini membaca kode teks `KL2-…` selain gambar kartu.
5. **Teks KODE JEJAK di Panel Guru** ("salin seluruh percakapan grup WhatsApp") dibiarkan: itu langkah guru
   di luar media, bukan tautan.
6. **"AR" di teks tampak** hanya ditemukan sekali (chip "Augmented Reality" di Tentang) → "Computer Vision".
   Kalimat kartu Modul 2 di menu ("Kamera memindai papan dan menyusun K = 2p + 2l") ikut diubah karena
   bertentangan dengan prinsip "siswa memodelkan": kini "Kamu menebak rumus keliling papan, lalu computer
   vision memeriksa bentuknya …". Kata "kamera" di dalam modul dibiarkan (bukan "AR").
7. **Isian nama/kelompok** berupa kartu di menu utama (tidak memblokir layar), kunci `jejak.nama.v1`,
   terpisah dari kemajuan. Nama hanya dipakai di kode kartu Modul 2. Tombol "Hapus semua kemajuan" tidak
   menghapus nama.
8. **Empat aspek** ditaruh sebagai empat kartu di atas peta (Topik, Tujuan Pembelajaran, Isi Media,
   Profil Pengembang), diterjemahkan ke en/zh/ko agar `test-bahasa.js` tetap lolos.
9. **Uji lama disesuaikan, bukan dimatikan**: dua asersi `test-kartu.js` yang memeriksa perilaku WhatsApp/tab
   baru diganti asersi mode lomba.

## Fase 3 — verifikasi fitur yang diklaim naskah

Semua fitur **sudah ada** (dibuat pada revisi sebelumnya, PR #6 dan #7). Fase ini menambahkan
`test-naskah.js` — satu uji eksplisit per klaim, dijalankan di mode lomba dengan **jaringan dimatikan**
(`context.setOffline(true)`): 28 uji, 0 gagal.

| # | Klaim | Status | Bukti |
|---|---|---|---|
| 1 | M2 Tebak Model: dugaan wajib sebelum "Kunci & buat model"; bentuk ekuivalen diterima lewat substitusi nilai acak (`tebakCocok`, tanpa eval); petunjuk bertingkat "4 sisi…" lalu "sisi berhadapan…, berapa p dan l?"; uji ulang diawali tebak lagi | **sudah ada** | N1 (10 uji) + `test-revisi.js`. Satu teks diselaraskan: catatan "Uji ulang" tidak lagi berkata "rumusnya akan keluar sama persis" (kesannya kamera yang menyusun) → "Sebelum kamera mengunci, kamu menebak lagi rumusnya". |
| 2 | M2 validasi rasio sisi kamera vs ukur siswa tetap tampil | **sudah ada** | N2 (tabel `#rt`) |
| 3 | M4 "Kamera membaca": tulis dulu lalu pindai; petunjuk "Jumlah kotak di ekspresimu belum sama dengan di meja"; batas 3× Periksa; dibuka guru (GURU + nomor misi) | **sudah ada** | N3 (6 uji) + `test-revisi.js` |
| 4 | M1 Pos 4 Peta Miskonsepsi + Panel Guru | **sudah ada** | N4 (3 uji) + `test.js` |
| 5 | M1 Pos 3 Debat Budi luring, tanpa jawaban akhir | **sudah ada** | N5 (5 uji); mode model bahasa dimatikan di mode lomba (Fase 2) |
