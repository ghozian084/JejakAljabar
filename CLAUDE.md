# JEJAK ALJABAR — media pembelajaran aljabar SMP

Konteks: karya untuk KMPM 2026 (Kompetisi Media Pembelajaran Matematika, Gema Mahasiswa
Matematika, HIMATIKA UPI). Penulis: Muhammad Ghozian Kafi Ahsan, guru matematika di
Semesta Bilingual Boarding School, Semarang.

Bahasa kerja: **Bahasa Indonesia**. Komentar kode, umpan balik siswa, dan pesan uji semuanya
berbahasa Indonesia. Jangan menulis komentar baru dalam bahasa Inggris.

---

## Aturan yang tidak boleh dilanggar

1. **Tanpa pustaka pihak ketiga.** Tidak ada CDN, tidak ada npm di sisi klien. Satu berkas
   HTML per modul, berjalan dari `file://` maupun HTTPS.
2. **Tanpa `eval` dan `new Function`.** Sistem pengelolaan pembelajaran sekolah menyajikan
   bahan di dalam bingkai ber-Content-Security-Policy ketat, dan keduanya diblokir di sana.
   Pernah terjadi: seluruh pemeriksa aljabar diam-diam mengembalikan NaN, jawaban benar
   siswa dinyatakan salah. Penilai ekspresi ditulis sendiri (tokenizer + recursive descent).
3. **Tanpa peladen, tanpa akun, tanpa kunci API.** Data siswa tidak pernah meninggalkan
   perangkat. Kunci API di dalam HTML sisi klien adalah kunci yang bocor.
4. **Setiap akses `localStorage` dibungkus try/catch.** Penyimpanan bisa ditolak sepenuhnya
   (mode penyamaran, kebijakan perangkat sekolah, iframe). Media harus tetap hidup.
5. **Warna tidak pernah berdiri sendiri.** Setiap penanda status wajib disertai label teks
   atau lambang.
6. **Kata "lepas" dilarang.** Istilah resminya "ikan satuan". Kata "lepas" terbaca sebagai
   "dikurangi" oleh siswa.

---

## Pipeline build — WAJIB dibaca sebelum menyunting

Dua berkas adalah **hasil gabungan**, bukan sumber. Menyuntingnya langsung akan hilang
pada build berikutnya.

```bash
# Modul 1
cat partA.html partB.html partC.html > jejak-aljabar.html
#   partA = CSS   |  partB = markup  |  partC = logika

# Modul 3
cat head3.html engine.js tail3.html > latihan.html
#   head3 = CSS+header  |  engine.js = mesin aljabar + GEN  |  tail3 = logika level
```

Berkas yang disunting langsung (bukan hasil gabungan):
`index.html`, `ar-ukur.html`, `ar-ekspresi.html`

Setelah menyunting `partA/partB/partC` atau `head3/tail3`, **selalu jalankan ulang cat**
sebelum menjalankan uji.

**Sesi terpandu:** `sesi.css` dan `sesi.js` adalah sumber. Salinannya ada di antara penanda
`/*<SESI-CSS>*/…/*</SESI-CSS>*/` dan `/*<SESI-JS>*/…/*</SESI-JS>*/` di berkas modul (dan
`sesi-contoh.html`). Setelah menyunting sumbernya: `node salin-sesi.js`, lalu `npm run build`.
`test-sesi.js` gagal bila ada salinan yang tertinggal.

`npm run build` menjalankan kedua `cat` di atas, lalu menyalin kelima berkas media ke
`public/` — direktori keluaran yang diminta Vercel. `public/` dibentuk ulang tiap build dan
tidak dilacak git. Uji tetap membaca berkas di akar, bukan di `public/`.

`vercel.json` menetapkan `buildCommand` (`npm run build && ls -l public`) + `outputDirectory`
secara eksplisit karena pengaturan dasbor Vercel bisa menimpa autodeteksi. Langkah build
cukup diubah di `package.json`. **Jangan menyalin perintah panjang ke `vercel.json`:** Vercel
menolak `buildCommand` lebih dari 256 karakter — pernah terjadi, seluruh pratinjau branch gagal
dibangun tanpa terlihat dari uji lokal.

---

## Menjalankan uji

```bash
npm i -D playwright && npx playwright install chromium   # sekali saja
for f in test.js test-ar.js test-latihan.js test-ekspresi.js \
         test-huruf.js test-menu.js test-tema.js test-kartu.js test-bahasa.js \
         test-revisi.js test-sesi.js test-lomba.js test-naskah.js; do
  printf "%-19s " "$f"; node $f | grep "^GAGAL:"
done
```

Keadaan sekarang: **1157 uji, 0 gagal** (branch `lomba/betc-2026`).

| Berkas uji | Cakupan | Lolos |
|---|---|---|
| `test.js` | Modul 1 | 114 |
| `test-ar.js` | Modul 2 (termasuk soal buatan siswa dan penghitung waktu) | 67 |
| `test-latihan.js` | Modul 3 | 47 |
| `test-ekspresi.js` | Modul 4 | 53 |
| `test-huruf.js` | Kebijakan huruf lintas modul | 24 |
| `test-menu.js` | Menu utama | 30 |
| `test-tema.js` | Tema warna + kontras WCAG | 73 |
| `test-kartu.js` | Kartu lapangan: Modul 2 → Panel Guru | 59 |
| `test-bahasa.js` | Pemilih bahasa, kelengkapan kamus, Modul 1 & 2 dalam en/zh/ko | 133 |
| `test-revisi.js` | Tebak Model (M2), tulis-dulu · batas 3× · kunci guru · Periksa teman (M4), kalimat prinsip | 80 |
| `test-lomba.js` | Mode lomba BETC 2026: config.js, tanpa tautan/permintaan ke luar, 4 aspek menu, identitas tanpa login, Salin kode KL2, Budi luring, service worker + luring (peladen lokal), mode cadangan di setiap langkah `pindai` sesi (360/1366 px), petunjuk tanpa jawaban, tanpa penyebutan lomba lain (KMPM), foto pengembang | 113 |
| `test-naskah.js` | Klaim naskah BETC (Fase 3), dijalankan luring: Tebak Model + petunjuk + uji ulang, rasio sisi, tulis-dulu M4 + batas 3× + GURU, Peta Miskonsepsi, Budi tanpa jawaban akhir | 28 |
| `test-sesi.js` | Kerangka sesi terpandu (7 jenis langkah, 360/1366 px, klasik, pulih muat ulang, kunci guru, kontras tema, salinan) + sesi Modul 4, 2, dan 1 + salinan `hidup.js` | 334 |

**Setiap perubahan wajib menjalankan kesebelasnya**, bukan hanya yang terkait. Sudah beberapa
kali perubahan di satu modul merusak modul lain.

---

## Peta berkas

| Berkas | Isi |
|---|---|
| `index.html` | Menu utama. Membaca kemajuan keempat modul, **tidak pernah menulis** ke sana. |
| `jejak-aljabar.html` | Modul 1 · Jejak Aljabar — 4 pos, Budi, Panel Guru (KODE JEJAK + kartu lapangan), Lembar Kerja PDF |
| `ar-ukur.html` | Modul 2 · Petualangan Lapangan — pindai papan mading, siswa mengukur, soal buatan siswa (Langkah 5), penghitung 20 menit, kartu hasil untuk guru |
| `latihan.html` | Modul 3 · Jelajah Enam Rimba — 6 unit × 4 level, mekanik nyawa |
| `ar-ekspresi.html` | Modul 4 · Bengkel Kartu — 8 misi dua arah, lembar kartu cetak |
| `kodesimpan.js` | Cuplikan bersama: bit-packing → Crockford base32 + checksum |
| `kartulapangan.js` | Cuplikan bersama: pita data hitam-putih di kartu hasil Modul 2. Format versi 3 (kartu 720×1210, pita 5 baris, sisa 6 simbol); kartu v1/v2 (720×1040, pita 4 baris) **tetap terbaca** — tata letaknya dikenali dari rasio gambar. **Disalin** ke `ar-ukur.html` dan `partC.html`; `test-kartu.js` memastikan salinannya sama persis |
| `tema-css.txt` / `tema-js.txt` | Cuplikan tema, **disalin** ke tiap berkas (bukan ditaut) |
| `bahasa-js.txt` | Cuplikan bahasa (ID · EN · 中文 · 한국어): pemilih, `terj()`/`tandai()`, `data-t`. **Disalin** ke `index.html`, `ar-ukur.html`, dan `partC.html` (Modul 1), dimuat SEBELUM skrip halaman |
| `sapu-warna.py` / `pasang-tema.py` | Skrip sekali pakai untuk memasang sistem tema |
| `makalah/` | Makalah lomba (docx-js). `isi.js` = naskah, `buat.js` = pembentuk Word |
| `sesi.js` / `sesi.css` | Kerangka **sesi terpandu** (satu langkah per layar, Satu si ikan pemandu). **Disalin** ke modul oleh `salin-sesi.js` |
| `hidup.js` | Lapisan **suara + gerak** bersama (Web Audio disintesis, tanpa berkas audio; tiga tingkat nyala · **pelan (bawaan)** · mati): bunyi benar/keliru/pulih/lencana/selesai, konfeti, Satu melompat, latar akuarium di menu, tombol 🔊 di samping Tema (`jejak.suara.v1`). **Disalin** ke keenam halaman (penanda `HIDUP-JS`) oleh `salin-sesi.js`. Kotak `.fb.show ok/bad/hint` dan toast ditangkap otomatis lewat MutationObserver — hanya ≤ 2,5 detik setelah sentuhan siswa. Nada keliru sengaja lembut; nada terbesar milik **pulih**; tidak ada hadiah beruntun. Gerak mati di `prefers-reduced-motion` |
| `sesi-contoh.html` | Halaman contoh Fase 1: ketujuh jenis langkah. Bukan bagian alur siswa |

---

## Mode lomba BETC 2026 (`config.js`)

`config.js` (`const MODE_LOMBA = true;`) dimuat paling awal di setiap halaman. Fitur yang melanggar aturan
lomba **dinonaktifkan, tidak dihapus**: mode model bahasa Budi (api.anthropic.com), tombol "Bagikan"
(Web Share → WhatsApp, diganti **Salin kode** `KL2-…` yang dibaca Panel Guru lewat `terimaKodeKartu`),
foto kartu yang membuka tab baru. Halaman memakai `modeLomba()` (`window.JEJAK_LOMBA !== false`; bila
config.js hilang, mode lomba dianggap aktif). Markup: `.hanya-lomba` / `.tanpa-lomba`. config.js juga
mendaftarkan `sw.js` (luring setelah kunjungan pertama; naikkan `VERSI` di sw.js setiap rilis) dan
memasang penjaga klik tautan ke domain lain. Nama/kelompok (tanpa login) diisi di menu utama, kunci
`jejak.nama.v1`. Uji lama boleh menimpa lewat `window.JEJAK_LOMBA = false` di `addInitScript`.
Pemulihan versi arsip: lihat `ARSIP.md`.

## Taksonomi M1–M6 — objek bersama

Satu taksonomi dipakai empat kali: mesin diagnostik mengklasifikasi, Budi memerankan,
pembangkit soal membangkitkan, KODE JEJAK menyandikan. **Jangan pernah dibuat terpisah
per modul.**

| Kode | Nama | Contoh |
|---|---|---|
| M1 | Variabel sebagai label | `3k` dibaca "3 kotak" |
| M2 | Konkatenasi | `2 + 3n` disederhanakan jadi `5n` |
| M3 | Tanda = sebagai perintah | "=" dibaca "hasilnya" |
| M4 | Pindah ruas tanpa operasi | suku dipindah sambil ganti tanda |
| M5 | Urutan pengurangan terbalik | "5 kurang dari y" → `5 − y` |
| M6 | Huruf bernilai tunggal | `n` dianggap satu angka rahasia |

---

## Keputusan desain yang harus dipertahankan

**Kamera memberi STRUKTUR, siswa memberi BESARAN.** Kamera tunggal tidak bisa membedakan
papan kecil yang dekat dari papan besar yang jauh. Keterbatasan itu adalah mesin didaktisnya.
Kalau AR diberi kemampuan mengukur otomatis, **variabelnya mati**.

**Poin diberikan untuk pemulihan, bukan untuk ketepatan.** Memperbaiki kekeliruan dibayar
lebih mahal daripada benar sejak awal. Kalau lapisan permainan membayar untuk "benar",
seluruh argumen media runtuh sendiri.

**Huruf itu bebas, strukturnya yang tidak.** Di Modul 1 & 4 huruf dipilih siswa → huruf lain
DITERIMA. Di Modul 3 huruf berasal dari soal → ditolak, tetapi **tanpa memotong nyawa dan
tanpa mencatat kode M**. Prinsipnya: media yang mendiagnosis harus lebih memilih diam
daripada menuduh keliru.

**Kartu lapangan membawa foto utuh — itu keputusan penulis, dengan sadar.** Foto tidak muat
di KODE JEJAK, jadi datanya yang dititipkan ke dalam gambar: pita kotak 18 px berisi sandi
KODE SIMPAN biasa, tahan pampatan JPEG WhatsApp. Siswa diingatkan memeriksa pratinjau
(jangan ada wajah teman). Panel Guru **tidak pernah menyimpan** kartu — hanya di memori.
Jejak di kartu bersifat **per pindaian** (`ST.jejak`), bukan kemajuan seumur `G`.

**Penghitung 20 menit Modul 2 adalah pengingat, bukan batas.** Saat habis tidak ada langkah yang
dikunci: batas yang memotong pengukuran mendorong siswa menebak angka, padahal siswa yang
memberi besaran. Dimulai dengan tombol (aba-aba guru), diukur dari jam dinding agar tahan
muat ulang, dilupakan setelah 3 jam. Menitnya ikut di kartu lapangan; batasnya satu angka,
`KARTU.BATAS_MENIT`, yang dipakai Modul 2 dan Panel Guru bersama.

**Soal buatan siswa (Modul 2, Langkah 5, pilihan): media memeriksa KUNCI, bukan kalimat.** Tanpa
peladen, media tidak bisa membaca bahasa bebas — kalimat soal dibaca guru di kartu lapangan.
Jenis soal diberi kerangka (maju, mundur, perubahan) karena tanpa kerangka hampir semua siswa
menulis soal Langkah 4 tanpa variabel. Kunci yang keliru dijawab dengan ajakan memeriksa lewat
substitusi balik, **tanpa membocorkan kunci yang benar**. Angka yang tidak tertulis di kalimat
hanya diberi catatan lunak (siswa mungkin menulisnya dengan huruf). Jejak soal per pindaian.

**Bahasa: teks sumber tetap bahasa Indonesia di dalam kode.** Kamus tiap halaman memetakan kalimat
Indonesia → en/zh/ko. Menu utama, Modul 1, dan Modul 2 sudah diterjemahkan; Modul 3, 4 belum
(menu memberi catatan). Kamus Modul 1 ada di `partC.html` (skrip kedua, "KAMUS MODUL 1").
Aturan menyunting di `index.html`, `ar-ukur.html`, `partB.html`, dan `partC.html`:
- kalimat baru di kode → `terj("…", {nilai})`; label tetap (nama lencana dsb.) → `tandai("…")`
  lalu `terj(label)` saat tampil; kalimat di markup → atribut `data-t` (elemennya **tidak boleh**
  berisi elemen ber-id), atribut → `data-t-attr="placeholder alt"`;
- setiap kalimat baru wajib punya entri di kamus halaman untuk **ketiga** bahasa, dengan
  placeholder `{x}` dan tag HTML yang sama — `test-bahasa.js` gagal bila ada yang terlewat;
- huruf variabel Modul 2 mengikuti bahasa lewat `lambang()`: id p/l K/L · en l/w P/A ·
  zh a/b C/S · ko a/b 둘레/넓이. Di kamus, huruf ditulis langsung dalam terjemahannya;
- huruf yang **disebut soal** Modul 1 mengikuti bahasa lewat `lambang1()` (`LAMBANG1`): p/B/L/k →
  en l/C/s/b · zh a/y/x/h · ko a/y/x/s. Huruf yang **dipilih siswa** (1.1) tetap bebas;
- bentuk jamak hanya di terjemahan: `{n|box|boxes}` (tunggal bila n = 1). Kuncinya memakai
  penanda ` #{n}` (`"kotak #{n}"`) yang dibuang lagi oleh `tanpaNomor()` dalam bahasa Indonesia;
- teks yang ditulis skrip digambar ulang di penangan `jejak:bahasa`; umpan balik yang sudah
  tampil dibiarkan dalam bahasa saat ia ditulis. Budi berbicara akrab (Korea: 반말), suara
  media memakai 해요체.
**Diagnosis teks bebas (Modul 1: q14 dan Budi) mencocokkan kata kunci Indonesia.** Keputusan
penulis: di bahasa selain Indonesia diagnosis itu **diam** — siswa menulis, tidak dinilai.
q14 diterima dan tercatat di Lembar Kerja untuk dibaca guru. Budi (`budiDiam()`) menerima satu
poinnya per argumen, berurutan; hanya **bukti angka** yang tetap diperiksa. Tidak ada kode M,
Peta Miskonsepsi tidak berubah, kegiatannya tetap terhitung selesai, dan siswa diberi tahu
alasannya. Mode model bahasa diabaikan di bahasa lain. Jawaban berstruktur (ekspresi, angka)
tetap didiagnosis di semua bahasa.

**Siswa memodelkan, kamera hanya memeriksa** (revisi setelah kritik juri: kamera kurang bernilai
untuk aljabar).
- Modul 2 · **Tebak Model**: setelah deteksi, "Kunci & buat model" baru aktif setelah siswa menulis
  dugaan rumus keliling. Ekuivalensi diuji dengan substitusi nilai acak (`uraiRumus`/`tebakCocok`,
  tanpa eval); dua huruf apa pun diterima. Salah → Petunjuk 1, Petunjuk 2, lalu model kamera +
  isian "apa bedanya". Dugaan pertama & jumlah petunjuk hanya **tercetak** di kartu (baris "Dugaan
  model"; jarak baris 36 → 32 px). Pita data **tidak** berubah. Opsi guru "Wajib tebak model" di
  bagian bawah halaman (`jejak.modul2.tebak.v1`, atau tautan `?tebak=0/1`), bawaan aktif.
- Modul 4: misi arah baca **menulis dulu, lalu memindai** (kartu Tulis dipindah ke atas kartu
  Pindai lewat `tataLangkah()`). Umpan balik salah berupa petunjuk, tanpa "seharusnya …" dan tanpa
  hitungan kamera. Batas `BATAS_PERIKSA` = 3 kesalahan per misi (hanya di misi, bukan mode bebas);
  habis → kunci, dibuka guru dengan kode **GURU + nomor misi** (GURU1 … GURU8). Kode tertanam di
  halaman — tujuannya jeda diskusi, bukan keamanan. Misi 7 & 8 = **Periksa teman**: kamera
  disembunyikan, teman menghitung lewat − +, "Minta penengah" memakai 1 kesempatan.

**Sesi terpandu (ala Duolingo) — Satu memandu, tidak pernah menjawab.** Satu langkah per layar;
Satu (ikan satuan, SVG orisinal, 4 ekspresi) di kiri, HP: di atas. Struktur sesi = DATA (array
langkah per modul); jenis: `info pilih susun ketik pindai ukur refleksi`. Langkah **meminjam**
elemen lama (`pinjam:[id]`) dan mengembalikannya saat ditinggalkan — pemeriksa, detektor, kartu,
mode cadangan tidak ditulis ulang. Salah → Petunjuk 1, Petunjuk 2, bukan jawaban. XP: jenis baru
4–6, memperbaiki + `xpPulih`; langkah yang meminjam pemeriksa lama tidak diberi XP lagi (tidak
dihitung dua kali). Jawaban `pilih` yang keliru **tidak** mencatat kode M. Progres di
`jejak.sesi.<modul>.v1`. Keputusan penulis: sesi hanya berbahasa Indonesia — di bahasa lain
modul memakai Tampilan klasik. **Tampilan klasik** (alur lama, untuk dokumentasi siswa):
satu kunci `jejak.klasik.v1` untuk semua modul, tautan `?klasik=1/0`, `window.JEJAK_KLASIK`
untuk uji. Kunci guru: Modul 4 tetap `GURU1–8`; Modul 1 batas 3× per langkah + `GURU` + nomor
pos; Modul 2 tanpa kunci (mengunci pengukuran mendorong menebak).

**Uji lama memeriksa Tampilan klasik.** `test.js`, `test-ekspresi.js`, `test-revisi.js`, `test-huruf.js` memasang
`window.JEJAK_KLASIK = true` lewat `addInitScript`; sesi terpandu diuji di `test-sesi.js`.

**Sesi Modul 4:** satu misi = satu sesi (`sesiMisi(i)`). Baca: info → [pilih miskonsepsi] → susun di
meja → tulis (`#jwb` dipinjam, belum dinilai) → pindai (`periksaTulis`, salah → "Perbaiki" kembali
ke tulis) → refleksi. Susun/BOS: info → [pilih] → pilih kartu → susun di meja → pindai
(`periksaSusun`) → [BOS: tulis] → refleksi. Pilihan miskonsepsi: misi 4 `2n + n`, misi 7
`5n + 2n + 4`; jawaban keliru dijawab "Coba susun di meja…". Langkah ber-`kunciMisi` memakai
`MI.kunci`/`btnBukaKunci` lama; langkah pilih memakai batas sesi dengan kode yang sama (GURU + nomor
misi). Urutan pilihan diacak **tetap** per misi (pilihan disimpan sebagai nomor urut).

**Sesi Modul 2:** satu ekspedisi = satu sesi (`jejak.sesi.m2.v1`). info (penghitung 20 menit dipinjam ke
bilah atas lewat `pinjamAtas`) → pilih bangun → tulis dugaan K (belum dinilai) → pindai (sesi mengisi
`#inTebak`, menekan `btnTebak`, lalu `btnLock`; salah → "Perbaiki" ke dugaan) → [jelaskan beda, bila 3×
keliru] → model → ukur p → ukur l (`btnCheck`; salah → ukur p) → hitung K (`btnK`) → pilih benda lain →
rumus benda lain (`tebakCocok`, tanpa pindai) → refleksi → [soal buatan sendiri, bisa dilewati] → kartu hasil.
Tanpa kunci guru. Gambar papan tidak disimpan: setelah muat ulang, langkah sesudah pindai mengembalikan
siswa ke pindai (`jaga()`), angka yang sudah ditulis tetap ada. Langkah ber-`lewatiBila` (dugaan saat
`?tebak=0`, jelaskan) tidak ikut dihitung di "Langkah x dari y". `perbaikiKe` boleh berupa fungsi.
Uji lama Modul 2 (`test-ar.js`, `test-kartu.js`, `test-bahasa.js`) memasang `JEJAK_KLASIK`.

**Sesi Modul 1:** empat sesi (`jejak.sesi.m1.v1`, logika di skrip terakhir `partC.html`), dibuka berurutan
(atau semua lewat "Buka semua pos"). s1 Pos 1 · Memberi nama: 1.1 → buka kotak (`#keranjang` dipinjam) →
1.3 → pilih "huruf bernilai tunggal?" → 1.4 (refleksi, dinilai `CHECK.q14`). s2 Pos 1 · Menyusun ekspresi:
susun keping (3 kotak + 4 ikan satuan; `7n` → uji angka, tanpa kode M) → 1.2 (keranjang dipinjam) → 1.5 →
refleksi. s3 Pos 2: neraca (`#neracaAlat` dipinjam; Satu bereaksi pada miringnya di balon DAN di
`#reaksiSatu` di bawah neraca) → pilih "kenapa sah?" → 2.2 → rumus terbalik → refleksi. s4 Pos 3: klaim Budi
(gelembung `.sesi-budi`, Budi ≠ Satu) → pilih bantahan → debat (`#chat` dipinjam; tombol utama "Kirim ke Budi"
memanggil `budiSend`) × 2 topik → refleksi. Semua isian lama diperiksa `CHECK.*` lewat `lama()`, jadi kode M,
LOG, Lembar Kerja, XP, dan lencana tetap dicatat modul. Batas 3× per langkah (debat tanpa batas); kode guru
GURU1 (s1, s2), GURU2 (s3), GURU3 (s4). Pos 4 tetap halaman biasa (tombol "Peta Miskonsepsi, Lembar Kerja &
Panel Guru"); opsi "Tampilan klasik" ada di kartu "Ringkasan siswa ini" Pos 4. Isi `#sesiDaftar` ditulis skrip
hanya saat sesi aktif — `test-bahasa.js` menolak teks Indonesia tersembunyi di bahasa lain. Tautan
`#panelGuru` tidak membuka sesi yang tersimpan.

**Arah latihan Modul 4 ditentukan misi, bukan dipilih siswa.** Kalau boleh memilih, hampir
semua siswa bertahan di arah "kamera membaca → aku menulis". Arah sebaliknya justru yang
jarang dilatih di kelas.

---

## Dua hal yang KEBAL TEMA — jangan diubah

1. **Lembar kartu cetak Modul 4 (`#lembar`)** — kartu harus hitam pekat di atas kertas
   putih. Pengenal kartu bergantung pada kontras itu. Ada 12 uji di `test-tema.js` yang
   memastikan latarnya tetap `rgb(255,255,255)` dan kartunya `rgb(0,0,0)` di keempat tema.
2. **Blok `@media print`** — mencetak selalu memakai tema Kertas. Tema gelap memboroskan
   tinta dan membuat Lembar Kerja PDF sulit dibaca guru.

---

## Bug yang pernah terjadi — jangan diulang

1. `new Function` mati di CSP ketat → seluruh pemeriksa aljabar diam-diam NaN.
2. Detektor Modul 2 mengunci bingkai gambar (piksel batas bernilai nol setelah blur).
   Perbaikan: `Float32Array.from(g)` sebelum blur + sempadan 3 piksel.
3. Kode M1–M6 ditampilkan tetapi tidak pernah didaftarkan ke peta, padahal umpan baliknya
   menjanjikan "dicatat di Peta Miskonsepsi".
4. Jawaban benar berhuruf lain didiagnosis M2 — **salah diagnosis**, lebih merusak daripada
   salah menilai.
5. Warna amber `#c97a10` hanya 3,35:1 di atas kartu putih (di bawah WCAG AA). Digelapkan
   ke `#a8630c`. Baru ketahuan ketika pemeriksa kontras dijalankan.
6. `say(id, kind, html, diagCode)` — argumen keempat adalah **kode M**, bukan prosa.
   Memasukkan kalimat penjelasan ke sana menyebabkan TypeError. **Terulang** di tombol kode
   simpan Modul 1: kode salah tidak memberi umpan balik sama sekali. Kini `test.js` memeriksa
   statis bahwa argumen keempat setiap `say()` di `partC.html` adalah `"M1"`–`"M6"`.
7. Skrip patch Python yang `assert`-nya gagal di tengah → tidak ada satu pun suntingan
   tersimpan. Selalu periksa hasilnya setelah menjalankan skrip patch.
8. Tautan `jejak-aljabar.html#panelGuru` dari menu utama mendarat di Pos 1 — Panel Guru ada
   di Pos 4 yang tersembunyi. Kini `bukaPanelDariHash()` menampilkan Pos 4 tanpa membuka
   kunci pos lain.
9. `say()` di Modul 1 **mencatat setiap pesan ke `LOG`** — riwayat jawaban siswa yang
   disimpan ke localStorage. Panel kartu lapangan versi pertama memakainya, sehingga pesan
   untuk guru (lengkap dengan nama berkas foto WhatsApp) ikut tersimpan sebagai riwayat siswa.
   Pesan untuk guru memakai `lapanganKata()`, yang tidak menyentuh penyimpanan.
10. Sandi pita dibentuk **per 5 bit**, jadi kapasitas pita tidak bisa dihitung per sel. Menambah
   3 bit ke 115 bit v2 menjadikannya 26 simbol = 130 sel, padahal pita 4 baris hanya 128 sel.
   Hitung ulang `ceil(bit / 5) + 2` simbol setiap kali format kartu berubah.
11. Kata "lepas" sempat lolos di enam kalimat Modul 1 (lencana Bangkit, umpan balik 2.2,
   catatan lembar kerja, Panel Guru). Diganti "meluruskan", "dibatalkan", "teratasi".
   `grep -n lepas partB.html partC.html` sebelum commit. Modul 3 (`engine.js`, penjelasan
   rumus terbalik di GEN) **masih** memuat "lepas dulu …" — belum diganti.

---

## Yang masih menggantung

- **Belum pernah diuji ke siswa sungguhan.** Angka 77% (Modul 2) dan 99% (Modul 4) berasal
  dari simulasi, bukan lapangan.
- Modul 2 belum punya Lembar Kerja PDF sendiri.
- Visual 3D dari `im02.html` (rangka bambu, Joglo) belum dipindahkan.
- **Terjemahan en/zh/ko belum diperiksa penutur asli** — terutama Mandarin dan Korea, dan
  istilah matematika sekolah setempat. Modul 3, 4 belum diterjemahkan.
- **Panel KODE JEJAK Modul 1 masih memakai `say()`** untuk pesan guru (`"kelas"`, `"kode"`),
  jadi pesan itu ikut tercatat di `LOG` — kelas masalah yang sama dengan bug no. 9.
- **Mode model bahasa Budi meminta kunci API di halaman**, bertentangan dengan aturan 3 dan
  klaim "tanpa kunci API" di menu utama. Perlu diputuskan penulis: dibuang, atau klaimnya
  dirumuskan ulang.
- **Makalah perlu diselaraskan dengan kartu lapangan.** `makalah/isi.js` menyatakan media
  "tidak memindahkan data peserta didik ke luar perangkat"; kartu lapangan mengirim foto
  lewat WhatsApp atas pilihan siswa. Klaim itu perlu dirumuskan ulang.
