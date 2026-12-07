# ARSIP — Jejak Aljabar "versi sempurna" (sebelum penyesuaian BETC 2026)

Diarsip pada 7 Desember 2026, sebelum media disesuaikan dengan aturan lomba BETC 2026.

## Penanda arsip

| Jenis | Nama | Komit |
|---|---|---|
| Tag | `v-sempurna-2026-12` | `10f81b0` (Merge PR #7) |
| Branch | `arsip/versi-sempurna` | `10f81b0` — **sudah di-push** ke GitHub |
| Branch kerja lomba | `lomba/betc-2026` | bercabang dari `10f81b0` |

> Catatan: tag `v-sempurna-2026-12` sudah dibuat di salinan lokal sesi ini, tetapi
> **push tag ditolak** oleh proksi git lingkungan kerja (HTTP 403). Branch
> `arsip/versi-sempurna` menunjuk komit yang sama, jadi isinya aman. Untuk memasang
> tagnya di GitHub, jalankan dari komputer sendiri:
>
> ```bash
> git fetch origin arsip/versi-sempurna
> git tag v-sempurna-2026-12 origin/arsip/versi-sempurna
> git push origin v-sempurna-2026-12
> ```

## Deployment Vercel yang aktif saat diarsip

- Proyek Vercel: `jejak-aljabar` (`prj_tAhfP0igC6hM7xsuzT6zAhHU2DW4`)
- Deployment production: `dpl_3LLdAeAYpr2jsZQqvPxRXYhVvN65`
  — `jejak-aljabar-1k76gkuqv-ghozis-projects-ae24431a.vercel.app`, status READY,
  dari `main` @ `10f81b0` (sama persis dengan isi arsip).
- Domain: jejakaljabar.alhazed.my.id
- Deployment ini adalah **kandidat rollback** di dasbor Vercel: kembali ke versi arsip
  bisa dilakukan dengan "Promote to Production"/"Instant Rollback" pada deployment ini.

## Daftar fitur saat diarsip

**Menu utama (`index.html`)** — peta empat modul, membaca kemajuan tiap modul (tidak menulis),
pemilih tema (4 tema, kontras WCAG), pemilih bahasa (ID · EN · 中文 · 한국어).

**Modul 1 · Jejak Aljabar (`jejak-aljabar.html`)** — 4 pos; Pos 1 memberi nama & menyusun ekspresi,
Pos 2 neraca, Pos 3 debat dengan Budi (mesin aturan luring; mode model bahasa opsional dengan
kunci API guru), Pos 4 Peta Miskonsepsi M1–M6, Lembar Kerja PDF, Panel Guru (KODE JEJAK + pembaca
kartu lapangan Modul 2). Empat sesi terpandu + Tampilan klasik. Kunci guru GURU1–GURU3.

**Modul 2 · Petualangan Lapangan (`ar-ukur.html`)** — pemindaian papan mading dengan kamera
(computer vision), mode cadangan simulasi/unggah foto/manual, Tebak Model, siswa mengukur,
validasi rasio sisi, substitusi, soal buatan siswa, penghitung 20 menit, kartu hasil bergambar
dengan pita data (dibagikan lewat WhatsApp / Web Share), sesi terpandu.

**Modul 3 · Jelajah Enam Rimba (`latihan.html`)** — 6 unit × 4 level, mekanik nyawa, pembangkit soal.

**Modul 4 · Bengkel Kartu (`ar-ekspresi.html`)** — 8 misi dua arah, tulis-dulu-lalu-pindai,
batas 3× Periksa + kunci GURU1–GURU8, Periksa teman (misi 7–8), lembar kartu cetak, sesi terpandu.

**Lintas modul** — KODE SIMPAN (Crockford base32 + checksum), tema, bahasa, 1007 uji otomatis.

## Cara pemulihan

Setelah 25 Jan 2027: merge `arsip/versi-sempurna` ke main ATAU set
`MODE_LOMBA = false` di `config.js`, deploy ulang, bersihkan cache service
worker lama.

Rinciannya:

1. **Pilihan A — kembali penuh ke arsip:**
   `git checkout main && git merge arsip/versi-sempurna` (atau `git reset --hard v-sempurna-2026-12`
   bila main memang ingin dikembalikan persis), lalu push dan biarkan Vercel membangun.
2. **Pilihan B — tetap di versi lomba, buka lagi semua fitur:** ubah `config.js` menjadi
   `const MODE_LOMBA = false;`, naikkan `VERSI` di `sw.js` agar cache lama dibuang, build & deploy.
3. **Bersihkan service worker lama** (versi lomba memasang `sw.js`). Versi arsip tidak punya
   service worker, jadi setelah Pilihan A perangkat yang pernah membuka versi lomba masih bisa
   menyajikan cache lama. Cara membersihkannya:
   - Pilihan A: tambahkan sementara berkas `sw.js` "pembunuh" berisi
     `self.addEventListener('install',()=>self.skipWaiting());
      self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.map(c=>caches.delete(c)))).then(()=>self.registration.unregister())));`
   - Di perangkat: Pengaturan situs → Hapus data, atau DevTools → Application → Service Workers → Unregister.
