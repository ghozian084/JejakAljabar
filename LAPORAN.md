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

## Fase 2.7 — penyebutan lomba lain, penghargaan, logo (diperiksa ulang 10 Des 2026)

Pencarian di teks semua halaman: `KMPM`, `HIMATIKA`, `UPI`, `Gema Mahasiswa`, `lomba`, `kompetisi`, `juara`,
`penghargaan`, `finalis`, `pemenang`, `award`, `medali`, `piala`, `logo`.

| # | Temuan | Letak | Penanganan saat `MODE_LOMBA` |
|---|---|---|---|
| 1 | "draft media untuk **KMPM 2026**" di kaki halaman Modul 1 (+ terjemahan en/zh/ko) | `partB.html` `footer.foot` | **Terlewat pada putaran 7 Des — diperbaiki.** Kaki lama ditandai `.tanpa-lomba`; kaki baru `.hanya-lomba` berbunyi "media pembelajaran aljabar SMP". Kamus en/zh/ko dilengkapi. |
| 2 | "Dihasilkan oleh JEJAK ALJABAR · draft media **KMPM 2026**." di Lembar Kerja PDF | `partC.html` `buildReport` | **Diperbaiki**: `modeLomba()` memilih "… · media pembelajaran aljabar SMP." |
| 3 | Halaman Tentang / Profil Pengembang | `index.html` | Bersih: hanya nama, jabatan, sekolah, pendidikan (UNNES), minat. Tidak ada penghargaan, logo, atau tautan lomba. Dibiarkan. |
| 4 | Penyebutan KMPM di berkas yang **tidak** disajikan ke pengguna | `CLAUDE.md`, `README.md`, `BACA-DULU.md`, `package.json` (description), `makalah/` | Dibiarkan (tidak ikut `public/`, tidak terlihat pengguna). |

`test-lomba.js` kini menolak `KMPM`/`HIMATIKA`/`Gema Mahasiswa`/`Kompetisi Media` di teks tampak keenam halaman
dan di Lembar Kerja, dan memastikan teks arsip kembali bila `MODE_LOMBA = false`.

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

## Fase 4 — sesi terpandu

Kerangka `sesi.js` + `sesi.css` dan sesi ketiga modul **sudah dibuat** pada PR #7 (Fase 1–4 sebelumnya:
komit `07f8ab1`, `cde6ffd`, `e1362e3`, `54ec101`). Fase ini mengaudit isinya terhadap spesifikasi —
tidak ada kode yang perlu diubah, jadi tidak ada komit per modul.

| Butir spesifikasi | Status |
|---|---|
| Satu langkah per layar, bilah progres, "Periksa" lalu "Lanjut" | ada |
| Satu: ikan SVG orisinal, 4 ekspresi (netral, semangat, berpikir, bangga); kiri + balon di desktop, kecil di atas di HP | ada (diperiksa lewat tangkapan layar 1366 & 360 px) |
| Bank kalimat acak: pembuka, benar, salah ke-1, salah ke-2, pulih (pujian terbesar), selesai | ada (`Sesi.KATA`, + `lanjut`, `habis`) |
| Jenis langkah info, pilih, susun, ketik, pindai, ukur, refleksi | ada (`sesi-contoh.html` memperlihatkan ketujuhnya) |
| Petunjuk bertingkat tanpa jawaban; XP terbesar untuk memperbaiki | ada (`xpPulih`) |
| Struktur sesi sebagai data; progres di localStorage dengan try/catch | ada (`jejak.sesi.<modul>.v1`) |
| Toggle "Tampilan klasik" di panel guru | ada (`jejak.klasik.v1`, `?klasik=1/0`) |
| **Modul 4**: 5–7 langkah per misi | **ada** — misi 1–8: 5, 5, 5, 6, 5, 5, 6, 6 langkah |
| M4 `pilih` "2x + x" (3x / 2xx / 3x² / 2x) dan "5x + 2x + 4" (7x + 4 / 11x / 11 / 7x); keliru → ajakan membuktikan dengan kartu | **ada** (misi 4 dan 7). Lihat keputusan 10. |
| M4 dua misi terakhir "Periksa teman" (kamera hanya lewat "Minta penengah") | ada (misi 7 & 8) |
| **Modul 2**: info → bangun → dugaan K → pindai → [petunjuk] → ukur p → ukur l → hitung K → rumus benda lain → refleksi → kartu | **ada**, dengan tambahan langkah "model" (perbandingan dugaan vs kamera), "pilih benda lain", dan soal buatan sendiri (bisa dilewati) |
| **Modul 1**: Pos 1 memberi nama, Pos 2 neraca (Satu bereaksi saat neraca miring), Pos 3 debat Budi (Budi tokoh terpisah) | **ada** (4 sesi: Pos 1 dibagi dua) |

Status per modul: **Modul 4 berhasil · Modul 2 berhasil · Modul 1 berhasil** — tidak ada modul yang
dikembalikan ke tampilan lama.

## Fase 5 — uji mandiri

Peramban tanpa layar: Chromium + Playwright bawaan lingkungan. Peladen lokal: `python3 -m http.server`
(dijalankan oleh `test-lomba.js`).

| Butir | Hasil | Bukti |
|---|---|---|
| Lebar 360 px dan 1366 px | **lulus** | `test-sesi.js` (sesi di 360/1366), `test-lomba.js` (langkah pindai M4 di 360 px tanpa geser samping; M2 di 360 & 1366), tangkapan layar menu & sesi |
| Mode luring (service worker aktif, jaringan dimatikan) | **lulus** | `test-lomba.js`: SW terpasang setelah kunjungan pertama, semua halaman di cache, 5 halaman terbuka dengan `setOffline(true)`, simulasi M2 & M4 berjalan; `test-naskah.js` seluruhnya luring |
| Tidak ada tautan eksternal yang bisa diklik | **lulus** | `test-lomba.js`: semua `a[href]` di 6 halaman asal-sama, tanpa `target=_blank`, tanpa permintaan jaringan ke luar; penjaga klik + `window.open` diuji |
| Mode cadangan simulasi/unggah/manual di semua langkah `pindai` | **lulus** | `test-lomba.js`: 8 misi M4 (misi 7–8: hitung manual + Minta penengah) dan sesi M2 (unggah foto polos → kerangka bantu manual; simulasi). Modul 1 tidak punya langkah pindai. |
| Toggle "Tampilan klasik" tidak error | **lulus** | `test-sesi.js` (M1, M2, M4: centang, `?klasik=1/0`) |
| Muat ulang di tengah sesi → progres kembali | **lulus** | `test-sesi.js` (ketiga modul + kunci guru) |
| Petunjuk tidak pernah menampilkan jawaban benar | **lulus** | `test-lomba.js` (sapuan semua langkah `pilih` M4 + bank kalimat Satu), `test-sesi.js`, `test-naskah.js`, `test-revisi.js` |
| Console bebas error | **lulus** | setiap berkas uji mencatat `pageerror` + `console.error`; 0 di semua halaman |

Seluruh suite: **1149 uji, 0 gagal** (13 berkas, termasuk `test-lomba.js` 112 dan `test-naskah.js` 28; dijalankan ulang 10 Des).

### Keputusan ambigu tambahan

10. **Huruf pada pilihan M4**: spesifikasi menulis "2x + x"; media memakai huruf yang **dipilih siswa**
    (bawaan `n`, sesuai kartu "kotak n"). Jadi pilihan tampil sebagai "2n + n" (3n / 2nn / 3n² / 2n) dan
    berubah menjadi "2x + x" bila siswa memilih huruf x. Dipertahankan karena aturan media "huruf itu bebas,
    strukturnya yang tidak"; mengganti ke x tetap berarti menyalahi kartu cetak.
11. **Fase 4 tanpa komit kode**: sesi sudah ada dan lolos uji; membangun ulang berarti mengganti kode yang
    sudah teruji (bertentangan dengan "dipakai ulang, bukan ditulis ulang").

12. **Putaran 10 Des: melanjutkan, bukan mengulang.** Branch `lomba/betc-2026` ternyata sudah berisi hasil
    putaran 7 Des (Fase 1–4 lengkap). Sesi ini mengaudit ulang setiap butir instruksi terhadap branch itu,
    memperbaiki yang terlewat (KMPM), dan tidak menulis ulang yang sudah lolos uji.
13. **Pengganti "KMPM 2026"** di versi lomba: "media pembelajaran aljabar SMP" (netral, tanpa menyebut lomba apa
    pun — termasuk BETC, karena penyebutan nama lomba di media tidak diminta).
14. **Branch `arsip/versi-sempurna`** sempat dibuat ulang oleh sesi ini dan kini menunjuk `fa2528b` =
    `10f81b0` + satu komit `ARSIP.md` (tanpa perubahan media). Merge ke main tetap aman; isi media identik
    dengan production saat diarsip. Tag `v-sempurna-2026-12` → `10f81b0`, push tag tetap ditolak proksi (403).
15. **Modul 2 setelah 3× dugaan keliru menampilkan model kamera** lalu meminta siswa menjelaskan bedanya. Ini
    keputusan desain yang terdokumentasi (CLAUDE.md, "Tebak Model") dan **bukan petunjuk**, jadi dibiarkan.
    Namun bila juri menafsirkan "teknologi tidak boleh memberi jawaban" secara ketat, ini satu-satunya titik
    di mana kamera memperlihatkan rumus. Perlu diputuskan penulis (alternatif: Petunjuk 3 tanpa model).

---

# RINGKASAN AKHIR

## 1. Arsip
- Branch **`arsip/versi-sempurna`** @ `fa2528b` (= `10f81b0` + ARSIP.md) — sudah di-push.
- Tag **`v-sempurna-2026-12`** @ `10f81b0` — dibuat lokal; **push ditolak proksi (403)**. Pasang dari komputer
  sendiri: `git fetch origin arsip/versi-sempurna && git tag v-sempurna-2026-12 origin/arsip/versi-sempurna && git push origin v-sempurna-2026-12`.
- Production saat diarsip: `dpl_3LLdAeAYpr2jsZQqvPxRXYhVvN65` (main @ `10f81b0`). Cara pemulihan: `ARSIP.md`.

## 2. Tautan eksternal
Lihat tabel Fase 2: `api.anthropic.com` (Budi, dimatikan), Web Share → WhatsApp (diganti **Salin kode**),
foto `blob:` `target=_blank` di Panel Guru (tanpa tab baru), ajakan WhatsApp di teks (versi lomba).
Tidak ada wa.me, Instagram, tautan profil, CDN, atau font luar.
Penyebutan lomba lain: **"KMPM 2026"** di kaki halaman Modul 1 dan Lembar Kerja PDF — terlewat pada 7 Des,
**diperbaiki 10 Des** (lihat Fase 2.7). Profil Pengembang bersih.

## 3. Fitur Fase 3
Kelimanya **sudah ada** dan kini punya uji eksplisit luring (`test-naskah.js`, 28/28). Satu teks diselaraskan
(catatan "Uji ulang" Modul 2).

## 4. Sesi terpandu
Modul 4 **berhasil** · Modul 2 **berhasil** · Modul 1 **berhasil** (sudah dibangun di PR #7, diaudit di sini).

## 5. Uji Fase 5
Semua butir **lulus** (360/1366 px, luring + service worker, tanpa tautan luar, mode cadangan di setiap
`pindai`, Tampilan klasik, muat ulang, petunjuk tanpa jawaban, console bersih). **1149 uji, 0 gagal** (dijalankan ulang 10 Des: 13 berkas uji).

## 6. Keputusan ambigu
Nomor 1–15 di atas (tag, config hilang → lomba aktif, SW dari config.js, Salin kode + Panel Guru membaca
kode, teks KODE JEJAK guru dibiarkan, kalimat Modul 2 di menu diubah, isian nama tidak memblokir, empat aspek
diterjemahkan, uji lama disesuaikan, huruf pilihan M4 mengikuti pilihan siswa, Fase 4 tanpa komit kode,
melanjutkan kerja 7 Des, teks pengganti KMPM, isi branch arsip, model kamera setelah 3× keliru di Modul 2).

## 7. Pratinjau & production
- **Preview (bukan production)**, dibangun otomatis oleh Vercel dari `lomba/betc-2026` (status READY, 10 Des):
  - URL tetap branch (selalu mengikuti komit terbaru): https://jejak-aljabar-git-lomba-betc-2026-ghozis-projects-ae24431a.vercel.app
  - Deployment komit `b4e700d`: https://jejak-aljabar-c5gub8bri-ghozis-projects-ae24431a.vercel.app (`dpl_DEmeFHLa5odZPg5RDWPqspWgD1bj`)
  - Dilindungi Vercel Authentication (buka dalam keadaan masuk ke akun Vercel). Komit laporan ini memicu satu
    pratinjau lagi; URL tetap branch di atas otomatis menunjuknya.
- Vercel CLI tidak terpasang di lingkungan kerja; tidak ada deploy production yang dilakukan.
- **Deploy ke production** (pilih salah satu, setelah membaca laporan ini):
  ```bash
  # A. lewat Git (disarankan): gabungkan ke main → Vercel membangun production otomatis
  git checkout main && git pull && git merge --no-ff lomba/betc-2026 && git push origin main

  # B. lewat Vercel CLI dari folder proyek (tanpa menyentuh main)
  npm i -g vercel && vercel link && vercel --prod

  # C. promosikan pratinjau yang sudah dicek
  vercel promote <URL-pratinjau>
  ```
- Setelah production: buka situs sekali dalam keadaan daring (service worker memasang cache), lalu uji
  luring dengan mode pesawat.
