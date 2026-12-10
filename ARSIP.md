# ARSIP — Jejak Aljabar "versi sempurna" (Desember 2026)

Arsip ini dibuat 10 Desember 2026, sebelum media disesuaikan untuk lomba guru BETC 2026
(batas 16 Des 2026). Versi lomba dikerjakan di branch `lomba/betc-2026`.

## Penanda arsip

| Jenis | Nama | Menunjuk ke |
|---|---|---|
| Branch | `arsip/versi-sempurna` | `10f81b0` (Merge PR #7, sesi terpandu) + berkas ARSIP.md ini |
| Tag (beranotasi) | `v-sempurna-2026-12` | `10f81b0` |

> Catatan: tag dibuat di repositori lokal sesi kerja, tetapi **pengirimannya ke GitHub ditolak
> proksi jaringan sesi (HTTP 403)**. Branch `arsip/versi-sempurna` sudah ada di GitHub dan
> memuat isi yang sama. Untuk memasang tag dari komputer sendiri:
>
> ```bash
> git fetch origin
> git tag -a v-sempurna-2026-12 10f81b0 -m "Arsip versi sempurna sebelum BETC 2026"
> git push origin v-sempurna-2026-12
> ```

## Deployment Vercel aktif saat diarsip

- Proyek: `jejak-aljabar` (tim "Ghozi's projects"), domain `jejakaljabar.alhazed.my.id`
- Deployment production: `dpl_3LLdAeAYpr2jsZQqvPxRXYhVvN65`
  (`jejak-aljabar-1k76gkuqv-ghozis-projects-ae24431a.vercel.app`), commit `10f81b0` dari `main`,
  status READY. Deployment ini bisa dipakai untuk *instant rollback* di dasbor Vercel.

## Fitur saat diarsip

- **Menu utama** (`index.html`): membaca kemajuan keempat modul, pemilih tema, pemilih bahasa
  (ID · EN · 中文 · 한국어), halaman Tentang.
- **Modul 1 · Jejak Aljabar** (`jejak-aljabar.html`): 4 pos, empat sesi terpandu (Satu si ikan
  pemandu), debat Budi (luring, diagnosis kata kunci), Peta Miskonsepsi M1–M6, Panel Guru
  (KODE JEJAK + pembaca kartu lapangan), Lembar Kerja PDF, Tampilan klasik.
- **Modul 2 · Petualangan Lapangan** (`ar-ukur.html`): pindai papan mading dengan computer vision,
  Tebak Model (wajib menebak rumus keliling sebelum model kamera), siswa mengukur, validasi rasio
  sisi, soal buatan siswa, penghitung 20 menit, kartu hasil ber-pita data (dibagikan lewat
  WhatsApp / unduh), mode cadangan simulasi / unggah foto / manual, sesi terpandu.
- **Modul 3 · Jelajah Enam Rimba** (`latihan.html`): 6 unit × 4 level, mekanik nyawa, pembangkit soal.
- **Modul 4 · Bengkel Kartu** (`ar-ekspresi.html`): 8 misi dua arah, tulis-dulu-lalu-pindai,
  batas 3× periksa + kunci guru GURU1–8, Periksa teman, lembar kartu cetak, sesi per misi.
- Mode model bahasa Budi (opsional, meminta kunci API — lihat CLAUDE.md "Yang masih menggantung").
- Uji otomatis: 11 berkas uji Playwright (1007 uji).

## Cara pemulihan

Setelah 25 Jan 2027: merge `arsip/versi-sempurna` ke main ATAU set
`MODE_LOMBA = false` di `config.js`, deploy ulang, bersihkan cache service
worker lama.

Rinciannya:

1. **Kembali penuh ke versi arsip**
   ```bash
   git checkout main && git merge arsip/versi-sempurna   # atau: git reset --hard v-sempurna-2026-12
   git push origin main                                  # Vercel membangun ulang production
   ```
   Versi arsip tidak punya service worker; peramban yang pernah membuka versi lomba masih
   menyimpan service worker lama. Lihat langkah 3.
2. **Tetap di versi lomba, hidupkan lagi semua fitur**: ubah `config.js` menjadi
   `const MODE_LOMBA = false;`, commit, push / deploy ulang.
3. **Bersihkan cache service worker lama**: naikkan nama cache (`VERSI`) di `sw.js` lalu deploy —
   service worker baru menghapus cache lama saat aktif. Bila kembali ke versi arsip (tanpa
   `sw.js`), sertakan `sw.js` "pembersih" yang hanya memanggil `self.registration.unregister()`
   dan menghapus semua `caches`, atau minta pengguna membuka DevTools → Application →
   Service Workers → Unregister + Clear storage.
