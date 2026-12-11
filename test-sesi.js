const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

/* Sesi terpandu — kerangka bersama (sesi.js + sesi.css).
   Fase 1 diuji lewat halaman contoh sesi-contoh.html: ketujuh jenis langkah,
   layar HP 360 px dan Chromebook 1366 px, Tampilan klasik, pulih setelah
   muat ulang, batas 3× + kunci guru, petunjuk yang tidak membocorkan
   jawaban, XP pemulihan, penyimpanan yang ditolak, dan salinan yang sama
   persis dengan sumbernya. Fase 2 (Modul 4), Fase 3 (Modul 2), dan Fase 4 (Modul 1) di bagian bawah. */
const BASE = "file://" + __dirname + "/";

(async () => {
  const browser = await chromium.launch();
  const R = [];
  const rec = (n, ok, extra) => R.push((ok ? 'PASS' : '**FAIL**') + '  ' + n + (extra ? '  → ' + extra : ''));
  const errs = [];
  const buka = async (url, vp, init) => {
    const ctx = await browser.newContext({ viewport: vp || { width: 1366, height: 768 } });
    if (init) await ctx.addInitScript(init);
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(url + ' PAGEERROR: ' + e.message));
    p.on('console', m => { if (m.type() === 'error') errs.push(url + ' ' + m.text()); });
    await p.goto(BASE + url); await p.waitForTimeout(250);
    return { p, ctx };
  };
  const utama = p => p.click('.sesi-utama');
  const bawah = p => p.textContent('.sesi-pesan');
  const nomor = p => p.textContent('.sesi-nomor');
  const tunggu = p => p.waitForTimeout(380);

  // ================= salinan sama persis =================
  {
    const css = fs.readFileSync(path.join(__dirname, 'sesi.css'), 'utf8').replace(/\s+$/, '');
    const js = fs.readFileSync(path.join(__dirname, 'sesi.js'), 'utf8').replace(/\s+$/, '');
    const potong = (s, k) => {
      const a = s.indexOf('/*<' + k + '>*/'), b = s.indexOf('/*</' + k + '>*/');
      return a < 0 || b < 0 ? null : s.slice(a + k.length + 6, b).replace(/^\n/, '').replace(/\n$/, '');
    };
    ['sesi-contoh.html', 'ar-ekspresi.html', 'ar-ukur.html', 'partA.html', 'partC.html'].forEach(f => {
      const s = fs.readFileSync(path.join(__dirname, f), 'utf8');
      const c = potong(s, 'SESI-CSS'), j = potong(s, 'SESI-JS');
      if (c === null && j === null) return;        // modul yang belum memasang sesi
      if (c !== null) rec('salinan sesi.css di ' + f + ' sama persis', c === css);
      if (j !== null) rec('salinan sesi.js di ' + f + ' sama persis', j === js);
    });
    // lapisan suara + gerak (hidup.js) disalin ke SEMUA halaman media
    const hd = fs.readFileSync(path.join(__dirname, 'hidup.js'), 'utf8').replace(/\s+$/, '');
    ['index.html', 'partC.html', 'ar-ukur.html', 'tail3.html', 'ar-ekspresi.html', 'sesi-contoh.html'].forEach(f =>
      rec('salinan hidup.js di ' + f + ' sama persis', potong(fs.readFileSync(path.join(__dirname, f), 'utf8'), 'HIDUP-JS') === hd));
    rec('hidup.js: tanpa eval / new Function, tanpa "lepas", localStorage dalam try',
      !/\beval\s*\(|new\s+Function/.test(hd) && !/lepas/i.test(hd) &&
      hd.split('\n').filter(l => /localStorage\./.test(l)).every(l => /try\s*\{/.test(l)));
    rec('tanpa eval / new Function di sesi.js', !/\beval\s*\(|new\s+Function/.test(js));
    rec('kata terlarang "lepas" tidak dipakai', !/lepas/i.test(js + css));
    rec('setiap akses localStorage di sesi.js berada dalam try',
      js.split('\n').filter(l => /localStorage\./.test(l)).every(l => /try\s*\{/.test(l)));
  }

  // ================= alur lengkap di dua ukuran layar =================
  for (const [w, h, nama] of [[360, 740, 'HP 360'], [1366, 768, 'Chromebook 1366']]) {
    const { p, ctx } = await buka('sesi-contoh.html', { width: w, height: h });
    await p.click('#btnMulai'); await tunggu(p);
    rec(nama + ': sesi terbuka satu layar penuh', await p.isVisible('.sesi') &&
      (await p.evaluate(() => document.body.classList.contains('sesi-buka'))));
    rec(nama + ': Satu tampil dengan balon kalimat', await p.isVisible('.sesi-satu svg') &&
      (await p.textContent('.sesi-balon')).trim().length > 5);
    const kotak = await p.evaluate(() => {
      const s = document.querySelector('.sesi-satu').getBoundingClientRect();
      const l = document.querySelector('.sesi-langkah').getBoundingClientRect();
      const b = document.querySelector('.sesi-balon').getBoundingClientRect();
      return { s, l, b, lebar: document.documentElement.scrollWidth };
    });
    if (w < 700) {
      rec(nama + ': Satu kecil di atas, balon di bawahnya, langkah di bawah', kotak.s.width <= 90 &&
        kotak.b.top >= kotak.s.bottom - 2 && kotak.l.top >= kotak.b.bottom - 2, JSON.stringify([kotak.s.width, kotak.b.top, kotak.l.top]));
    } else {
      rec(nama + ': Satu di kiri, langkah di kanan', kotak.s.right <= kotak.l.left);
    }
    rec(nama + ': tidak ada gulir mendatar', kotak.lebar <= w, String(kotak.lebar));
    rec(nama + ': bilah kemajuan dan tombol keluar ada', await p.isVisible('.sesi-bar') && await p.isVisible('.sesi-keluar'));

    // info → pilih
    await utama(p); await tunggu(p);
    rec(nama + ': info → langkah 2 dengan tombol Lanjut', /Langkah 2/.test(await nomor(p)));
    // pilih tanpa memilih → belum, bukan salah
    await utama(p);
    rec(nama + ': Periksa tanpa memilih → diminta memilih, bukan dihitung salah',
      (await p.getAttribute('.sesi-bawah', 'data-status')) === 'belum' &&
      (await p.evaluate(() => Sesi.kini().catatan('pilih').salah)) === 0);
    // salah 1 → petunjuk 1, ajakan membuktikan dengan kartu
    await p.click('.sesi-pilihan >> nth=1'); await utama(p);
    let t = await bawah(p);
    rec(nama + ': jawaban keliru → status ✗ + teks, bukan warna saja', /✗/.test(t) && /Belum tepat/.test(t));
    rec(nama + ': Satu mengajak membuktikan dengan kartu fisik', /Ada kartu “nn”/.test(t));
    rec(nama + ': petunjuk bertingkat — Petunjuk 1', /Petunjuk 1:/.test(t));
    rec(nama + ': petunjuk tidak menyebut jawaban benar (3n)', !/\b3n\b(?!²)/.test(t.replace(/3n²/g, '')), t.slice(0, 90));
    rec(nama + ': ekspresi Satu berubah jadi berpikir',
      (await p.getAttribute('.sesi-satu svg', 'data-eksp')) === 'berpikir');
    await p.click('.sesi-pilihan >> nth=3'); await utama(p);
    t = await bawah(p);
    rec(nama + ': salah ke-2 → Petunjuk 2', /Petunjuk 2:/.test(t) && !/\b3n\b/.test(t.replace(/3n²/g, '')));
    const xpSebelum = await p.evaluate(() => Sesi.kini().S.xp);
    await p.click('.sesi-pilihan >> nth=0'); await utama(p);
    t = await bawah(p);
    const xpPulih = (await p.evaluate(() => Sesi.kini().S.xp)) - xpSebelum;
    rec(nama + ': diperbaiki sendiri → pujian paling besar + ekspresi bangga',
      /Diperbaiki sendiri/.test(t) && (await p.getAttribute('.sesi-satu svg', 'data-eksp')) === 'bangga');
    rec(nama + ': XP memperbaiki (4+8) lebih besar dari XP benar langsung (4)', xpPulih === 12, String(xpPulih));
    await utama(p); await tunggu(p);

    // susun: ketuk keping
    rec(nama + ': langkah susun tampil', /Langkah 3/.test(await nomor(p)));
    await p.click('.sesi-stok .sesi-keping >> text=7n'); await utama(p);
    rec(nama + ': susun keliru (7n) → salah', (await p.getAttribute('.sesi-bawah', 'data-status')) === 'salah');
    await p.click('.sesi-papan .sesi-keping');           // kembalikan 7n
    rec(nama + ': ketuk keping di papan → kembali ke stok', (await p.$$('.sesi-papan .sesi-keping')).length === 0);
    for (const k of ['2n', '+', '5']) await p.click('.sesi-stok .sesi-keping >> text="' + k + '"');
    await utama(p);
    rec(nama + ': susun 2n + 5 → benar', (await p.getAttribute('.sesi-bawah', 'data-status')) === 'benar');
    await utama(p); await tunggu(p);

    // ketik
    await p.fill('.sesi-input', '3a+4'); await p.press('.sesi-input', 'Enter');
    rec(nama + ': ketik dengan huruf lain diterima (Enter memeriksa)', (await p.getAttribute('.sesi-bawah', 'data-status')) === 'benar');
    await utama(p); await tunggu(p);

    // pindai: alat lama dipinjam, ketiga mode cadangan
    rec(nama + ': pindai meminjam alat lama ke dalam layar langkah',
      await p.evaluate(() => !!document.querySelector('.sesi #contohAlat')));
    await utama(p);
    rec(nama + ': pindai tanpa gambar → diminta memindai dulu', (await p.getAttribute('.sesi-bawah', 'data-status')) === 'belum');
    await p.click('.sesi #contohUnggah'); await utama(p);
    rec(nama + ': unggah foto berjalan di dalam langkah pindai (2 kotak → salah)', (await p.getAttribute('.sesi-bawah', 'data-status')) === 'salah');
    await p.click('.sesi #contohAlat button[data-k="1"]'); await utama(p);
    rec(nama + ': hitung manual − + berjalan → benar', (await p.getAttribute('.sesi-bawah', 'data-status')) === 'benar');
    await utama(p); await tunggu(p);
    rec(nama + ': alat lama dikembalikan ke tempat asalnya',
      await p.evaluate(() => document.getElementById('contohAlat').parentElement.id === 'cAlat'));

    // ukur
    await p.fill('.sesi-input', '7'); await utama(p);
    rec(nama + ': ukur tak masuk akal → petunjuk', /Petunjuk 1:/.test(await bawah(p)));
    await p.fill('.sesi-input', '120'); await utama(p);
    rec(nama + ': ukur diperbaiki → benar', (await p.getAttribute('.sesi-bawah', 'data-status')) === 'benar');
    await utama(p); await tunggu(p);

    // refleksi
    await p.fill('.sesi-refleksi', 'ok'); await utama(p);
    rec(nama + ': refleksi terlalu pendek → diminta menulis, tidak dinilai salah',
      (await p.getAttribute('.sesi-bawah', 'data-status')) === 'belum');
    await p.fill('.sesi-refleksi', 'Karena 2n belum diketahui nilainya, sedangkan 5 sudah pasti.'); await utama(p);
    await utama(p); await tunggu(p);

    // layar akhir
    const akhir = await p.textContent('.sesi-isi');
    rec(nama + ': layar akhir memuat ringkasan (diperbaiki sendiri, petunjuk, XP)',
      /diperbaiki sendiri/.test(akhir) && /petunjuk dipakai/.test(akhir) && /XP/.test(akhir));
    const angka = await p.$$eval('.sesi-angka b', bs => bs.map(b => b.textContent));
    rec(nama + ': 4 langkah diperbaiki sendiri, 5 petunjuk dipakai', angka[0] === '4' && angka[1] === '5', angka.join(','));
    rec(nama + ': XP di ringkasan = XP yang benar-benar masuk modul',
      +angka[2].replace('+', '') === (await p.evaluate(() => +document.getElementById('xpContoh').textContent)), angka[2]);
    await utama(p); await tunggu(p);
    rec(nama + ': selesai → sesi tertutup, tercatat tuntas', !(await p.$('.sesi')) &&
      /tuntas/.test(await p.textContent('#statusSesi')));
    await ctx.close();
  }

  // ================= contoh simulasi di dalam langkah pindai =================
  {
    const { p, ctx } = await buka('sesi-contoh.html', { width: 360, height: 740 });
    await p.click('#btnUlang'); await tunggu(p);
    await p.evaluate(() => Sesi.kini().ke('pindai')); await tunggu(p);
    await p.click('.sesi #contohSim'); await utama(p);
    rec('contoh simulasi berjalan di dalam langkah pindai', (await p.getAttribute('.sesi-bawah', 'data-status')) === 'benar');
    await ctx.close();
  }

  // ================= muat ulang di tengah sesi =================
  {
    const { p, ctx } = await buka('sesi-contoh.html');
    await p.click('#btnMulai'); await tunggu(p);
    await utama(p); await tunggu(p);
    await p.click('.sesi-pilihan >> nth=2'); await utama(p);
    await p.reload(); await p.waitForTimeout(500);
    rec('muat ulang → sesi langsung kembali ke langkah terakhir', /Langkah 2/.test(await nomor(p)));
    rec('muat ulang → hitungan salah & pilihan keliru ikut pulih',
      (await p.evaluate(() => Sesi.kini().catatan('pilih').salah)) === 1 &&
      (await p.getAttribute('.sesi-pilihan >> nth=2', 'data-hasil')) === 'salah');
    rec('muat ulang → Satu menyambut kembali', /kembali/i.test(await p.textContent('.sesi-balon')));
    await p.click('.sesi-keluar');
    rec('tombol keluar menutup sesi, progres tetap tersimpan', !(await p.$('.sesi')) &&
      /langkah 2/.test(await p.textContent('#statusSesi')));
    await ctx.close();
  }

  // ================= batas 3× + kunci guru =================
  {
    const { p, ctx } = await buka('sesi-contoh.html');
    await p.click('#btnUlang'); await tunggu(p);
    await utama(p); await tunggu(p);
    for (const i of [1, 2, 3]) {
      await p.click('.sesi-pilihan >> nth=' + i); await utama(p);
      if (i < 3) await utama(p);                         // Coba lagi
    }
    rec('3 kesalahan → terkunci, "Diskusikan dengan kelompokmu"',
      (await p.getAttribute('.sesi-bawah', 'data-status')) === 'kunci' &&
      /Diskusikan dengan kelompokmu/.test(await bawah(p)));
    rec('terkunci → pilihan tidak bisa diganti', await p.evaluate(() => {
      document.querySelectorAll('.sesi-pilihan')[0].click();
      return Sesi.kini().catatan('pilih').isi !== 0;
    }));
    await p.fill('.sesi-kodeguru', 'GURU9'); await utama(p);
    rec('kode guru keliru ditolak', /belum tepat/.test(await p.textContent('.sesi-kodepesan')));
    await p.reload(); await p.waitForTimeout(500);
    rec('kunci bertahan setelah muat ulang', (await p.getAttribute('.sesi-bawah', 'data-status')) === 'kunci');
    await p.fill('.sesi-kodeguru', 'guru1'); await utama(p);
    rec('kode guru GURU1 membuka kunci', (await p.getAttribute('.sesi-bawah', 'data-status')) === '' &&
      (await p.textContent('.sesi-utama')) === 'Periksa');
    const semua = await p.textContent('.sesi');
    rec('selama terkunci pun jawaban benar tidak ditampilkan', !/jawabannya|seharusnya/i.test(semua));
    await ctx.close();
  }

  // ================= Tampilan klasik =================
  {
    const { p, ctx } = await buka('sesi-contoh.html?klasik=1');
    rec('?klasik=1 → Sesi.aktif() palsu, sesi tidak dibuka', !(await p.evaluate(() => Sesi.aktif())) && !(await p.$('.sesi')));
    rec('?klasik=1 tersimpan → kotak opsi guru tercentang', await p.isChecked('#optKlasik'));
    await p.goto(BASE + 'sesi-contoh.html'); await p.waitForTimeout(250);
    rec('pilihan klasik diingat tanpa tautan', await p.evaluate(() => Sesi.klasik()));
    await p.click('#opsiGuru summary'); await p.uncheck('#optKlasik');
    rec('mematikan Tampilan klasik → sesi aktif lagi', await p.evaluate(() => Sesi.aktif()));
    await ctx.close();
  }

  // ================= penyimpanan ditolak =================
  {
    const tolak = () => {
      Object.defineProperty(window, 'localStorage', { get() { throw new Error('SecurityError'); } });
    };
    const { p, ctx } = await buka('sesi-contoh.html', null, tolak);
    await p.click('#btnMulai'); await tunggu(p);
    await utama(p); await tunggu(p);
    await p.click('.sesi-pilihan >> nth=0'); await utama(p);
    rec('localStorage ditolak → sesi tetap berjalan', (await p.getAttribute('.sesi-bawah', 'data-status')) === 'benar');
    await ctx.close();
  }

  // ================= keempat tema: tombol utama terbaca =================
  {
    const { p, ctx } = await buka('sesi-contoh.html');
    await p.click('#btnMulai'); await tunggu(p);
    const hasil = await p.evaluate(() => {
      const lum = c => {
        const m = c.match(/\d+(\.\d+)?/g).map(Number).slice(0, 3).map(v => {
          v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
        });
        return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2];
      };
      const rasio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
      return ['kertas', 'laut', 'malam', 'kontras'].map(t => {
        __tema.pakai(t);
        const b = getComputedStyle(document.querySelector('.sesi-utama'));
        const s = getComputedStyle(document.querySelector('.sesi'));
        const n = getComputedStyle(document.querySelector('.sesi-nomor'));
        const kartu = getComputedStyle(document.querySelector('.sesi-isi'));
        return [t, rasio(b.color, b.backgroundColor), rasio(n.color, kartu.backgroundColor), rasio(s.color, s.backgroundColor)];
      });
    });
    hasil.forEach(([t, a, b, c]) => rec('tema ' + t + ': kontras tombol, teks kecil, teks utama ≥ 4,5:1',
      a >= 4.5 && b >= 4.5 && c >= 4.5, [a, b, c].map(x => x.toFixed(2)).join(' / ')));
    await ctx.close();
  }

  // =====================================================================
  //                         FASE 2 — MODUL 4
  // =====================================================================
  const PNG_POLOS = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAEAAAAAwCAIAAAAuKetIAAAAT0lEQVR4nO3PMQ0AMAzAsPJHNlgFscOqFCNI5h03OuBXA1oDWgNaA1oDWgNaA1oDWgNaA1oDWgNaA1oDWgNaA1oDWgNaA1oDWgNaA1oD2gL3MCGliNTTOwAAAABJRU5ErkJggg==', 'base64');
  const status = p => p.getAttribute('.sesi-bawah', 'data-status');
  const keMisi = (p, k) => p.evaluate(k => {
    __mi.MI.i = k; __mi.MI.coba = 0; __mi.MI.kunci = false; __mi.MI.cobaMisi = -1;
    __mi.terapkanMisi(); __sesi4.renderBeranda();
  }, k);
  const jawabanMeja = p => p.evaluate(() => { const s = __ae.ST; return (s.sq === 1 ? '' : s.sq) + 'n' + (s.ci ? '+' + s.ci : ''); });

  for (const [w, h, nama] of [[360, 740, 'M4 HP 360'], [1366, 768, 'M4 Chromebook 1366']]) {
    const { p, ctx } = await buka('ar-ekspresi.html', { width: w, height: h });
    rec(nama + ': bawaan = sesi terpandu; kartu Pindai & Tulis klasik tersembunyi',
      await p.evaluate(() => document.body.classList.contains('mode-sesi')) &&
      !(await p.isVisible('#cPindai')) && !(await p.isVisible('#cJawab')) && await p.isVisible('#btnSesi'));
    rec(nama + ': Mode bebas hanya di Tampilan klasik', !(await p.isVisible('#btnBebas')));
    await p.click('#btnSesi'); await tunggu(p);
    rec(nama + ': misi 1 dibuka sebagai sesi 5 langkah', /Langkah 1 dari 5/.test(await nomor(p)) && /Misi 1/.test(await p.textContent('.sesi-judul')));
    await utama(p); await tunggu(p);
    rec(nama + ': langkah instruksi susun kartu di meja', /Susun kartu di meja/.test(await p.textContent('.sesi-judul')));
    await utama(p); await tunggu(p);
    rec(nama + ': menulis DULU — isian #jwb dipinjam ke layar langkah',
      /Tulis ekspresinya dulu/.test(await p.textContent('.sesi-judul')) && await p.evaluate(() => !!document.querySelector('.sesi #jwb')));
    await utama(p);
    rec(nama + ': Lanjut tanpa menulis → diminta menulis', (await status(p)) === 'belum');
    await p.fill('#jwb', '9n+9'); await utama(p); await tunggu(p);
    rec(nama + ': lalu pindai — alat kamera dipinjam ke layar langkah',
      await p.evaluate(() => !!document.querySelector('.sesi #kameraAlat') && !!document.querySelector('.sesi #hitungAlat')));
    await utama(p);
    rec(nama + ': Periksa sebelum memindai → diminta memindai, kesempatan tidak berkurang',
      (await status(p)) === 'belum' && (await p.evaluate(() => __mi.MI.coba)) === 0);
    // unggah foto polos → 0 kartu; lalu tombol − + (manual)
    await p.setInputFiles('.sesi #file', { name: 'polos.png', mimeType: 'image/png', buffer: PNG_POLOS });
    await p.waitForTimeout(300);
    await p.click('.sesi #btnPindai'); await p.waitForTimeout(250);
    rec(nama + ': unggah foto berjalan di dalam langkah pindai', /Tidak ada kartu/.test(await p.textContent('.sesi #fb-pindai')));
    await p.click('.sesi [data-adj="sq:1"]'); await p.click('.sesi [data-adj="sq:1"]'); await p.click('.sesi [data-adj="ci:1"]');
    await utama(p);
    let t = await bawah(p);
    rec(nama + ': hitung manual − + berjalan; jawaban keliru → ✗ + petunjuk', (await status(p)) === 'salah' && /Petunjuk 1:/.test(t));
    rec(nama + ': umpan balik tidak menyebut ekspresi yang benar (2n + 1)', !/2n ?\+ ?1\b/.test(t), t.slice(0, 80));
    rec(nama + ': kesempatan misi berkurang 1 (mekanisme lama)', (await p.evaluate(() => __mi.MI.coba)) === 1);
    rec(nama + ': tombol berubah jadi "Perbaiki"', (await p.textContent('.sesi-utama')) === 'Perbaiki');
    await utama(p); await tunggu(p);
    rec(nama + ': Perbaiki → kembali ke langkah menulis, tulisan lama masih ada',
      /Tulis ekspresinya/.test(await p.textContent('.sesi-judul')) && (await p.inputValue('#jwb')) === '9n+9');
    await p.fill('#jwb', '2n + 1'); await utama(p); await tunggu(p);
    // contoh simulasi juga harus jalan di dalam langkah
    await p.click('.sesi #btnSim'); await p.waitForTimeout(200); await p.click('.sesi #btnPindai'); await p.waitForTimeout(250);
    rec(nama + ': contoh simulasi berjalan di dalam langkah pindai', /Terbaca/.test(await p.textContent('.sesi #fb-pindai')));
    const jm = await jawabanMeja(p);
    await p.evaluate(() => Sesi.kini().ke('tulis')); await tunggu(p);
    await p.fill('#jwb', jm); await utama(p); await tunggu(p);
    const xp0 = await p.evaluate(() => __mi.MI.xp);
    await utama(p);
    rec(nama + ': jawaban diperbaiki → "Diperbaiki sendiri!"', (await status(p)) === 'benar' && /Diperbaiki sendiri/.test(await bawah(p)));
    rec(nama + ': misi lulus lewat lulusMisi() lama, XP memperbaiki (12+8)',
      (await p.evaluate(() => !!__mi.MI.selesai[0])) && (await p.evaluate(() => __mi.MI.xp)) - xp0 === 20);
    await utama(p); await p.waitForTimeout(1600);
    await p.fill('.sesi-refleksi', 'Angka di depan huruf itu banyaknya kotak, isinya belum diketahui.');
    await utama(p); await utama(p); await tunggu(p);
    const ang = await p.$$eval('.sesi-angka b', bs => bs.map(b => b.textContent));
    rec(nama + ': ringkasan: 1 langkah diperbaiki, XP dari modul', ang[0] === '1' && +ang[2].replace('+', '') >= 20, ang.join(','));
    await utama(p); await tunggu(p);
    rec(nama + ': kembali ke bengkel → tombol misi 2', /Mulai misi 2/.test(await p.textContent('#btnSesi')));
    rec(nama + ': alat lama kembali ke tempat asal',
      await p.evaluate(() => document.getElementById('kameraAlat').closest('#cPindai') !== null &&
                              document.getElementById('jwb').closest('#cJawab') !== null));
    rec(nama + ': tidak ada gulir mendatar', (await p.evaluate(() => document.documentElement.scrollWidth)) <= w);
    await ctx.close();
  }

  // ---------- misi susun: pilih kartu, tanpa membocorkan jawaban ----------
  {
    const { p, ctx } = await buka('ar-ekspresi.html', { width: 360, height: 740 });
    await keMisi(p, 1);
    await p.click('#btnSesi'); await tunggu(p);
    await utama(p); await tunggu(p);
    rec('M4 susun: langkah "Kartu apa yang kamu butuhkan?"', /Kartu apa/.test(await p.textContent('.sesi-judul')));
    const opsi = await p.$$eval('.sesi-pilihan', bs => bs.map(b => b.textContent.trim()));
    const benar = await p.evaluate(() => __sesi4.opsiKartu(__mi.MISI[1].t, 1).findIndex(o => o.benar));
    rec('M4 susun: 4 pilihan, tepat satu benar', opsi.length === 4 && benar >= 0);
    const salah = [0, 1, 2, 3].find(k => k !== benar);
    await p.click('.sesi-pilihan >> nth=' + salah); await utama(p);
    let t = await bawah(p);
    rec('M4 susun: pilihan keliru → ajakan membuktikan di meja + petunjuk', /Coba|susun di meja|hitung/i.test(t) && /Petunjuk 1:/.test(t));
    rec('M4 susun: umpan balik tidak memuat teks pilihan yang benar', !t.includes(opsi[benar]), opsi[benar]);
    rec('M4 susun: pilihan keliru tidak mencatat kode M', !/M[1-6]\b/.test(t));
    await p.click('.sesi-pilihan >> nth=' + benar); await utama(p);
    rec('M4 susun: diperbaiki → benar', (await status(p)) === 'benar');
    await utama(p); await tunggu(p); await utama(p); await tunggu(p);
    rec('M4 susun: pindai susunan', /Pindai susunanmu/.test(await p.textContent('.sesi-judul')));
    await p.click('.sesi [data-adj="sq:1"]'); await p.click('.sesi [data-adj="sq:1"]');
    await utama(p);
    rec('M4 susun: susunan 2 kotak → periksaSusun lama membenarkan', (await status(p)) === 'benar' &&
      (await p.evaluate(() => !!__mi.MI.selesai[1])));
    await ctx.close();
  }

  // ---------- pilihan miskonsepsi 2n + n dan 5n + 2n + 4 ----------
  for (const [k, cari, benarTeks, kartuSalah] of [[3, '2n + n', '3n', 'nn'], [6, '5n + 2n + 4', '7n + 4', null]]) {
    const { p, ctx } = await buka('ar-ekspresi.html');
    await keMisi(p, k);
    await p.click('#btnSesi'); await tunggu(p); await utama(p); await tunggu(p);
    rec('M4 misi ' + (k + 1) + ': langkah pilih "' + cari + ' = ?"', (await p.textContent('.sesi-tanya')).includes(cari));
    const opsi = await p.$$eval('.sesi-pilihan', bs => bs.map(b => b.textContent.trim()));
    const ib = opsi.indexOf(benarTeks);
    rec('M4 misi ' + (k + 1) + ': pilihan memuat jawaban + 3 pengecoh', ib >= 0 && opsi.length === 4, opsi.join(' / '));
    for (const j of [0, 1, 2, 3].filter(j => j !== ib).slice(0, 2)) {
      await p.click('.sesi-pilihan >> nth=' + j); await utama(p);
      const t = await bawah(p);
      rec('M4 misi ' + (k + 1) + ': keliru "' + opsi[j] + '" → ajakan menyusun di meja, tanpa jawaban',
        /Coba susun di meja/.test(t) && !t.includes(benarTeks), t.slice(0, 90));
      await utama(p);
    }
    if (kartuSalah) {
      const j = opsi.indexOf('2' + kartuSalah);
      await p.click('.sesi-pilihan >> nth=' + j); await utama(p);
      rec('M4: "2nn" dijawab Satu: Ada kartu “nn”?', /Ada kartu “nn”/.test(await bawah(p)));
    }
    await ctx.close();
  }

  // ---------- batas 3× + kunci guru lama ----------
  {
    const { p, ctx } = await buka('ar-ekspresi.html');
    await keMisi(p, 0);
    await p.click('#btnSesi'); await tunggu(p);
    await p.evaluate(() => Sesi.kini().ke('tulis')); await tunggu(p);
    await p.fill('#jwb', '9n'); await utama(p); await tunggu(p);
    await p.click('.sesi [data-adj="sq:1"]'); await p.click('.sesi [data-adj="ci:1"]');
    for (let k = 0; k < 3; k++) {
      await utama(p); await tunggu(p);                     // Periksa → salah
      if (k < 2) { await utama(p); await tunggu(p); await p.fill('#jwb', '9n+' + k); await utama(p); await tunggu(p); }
    }
    rec('M4: 3 kesalahan → MI.kunci (mekanisme lama) dan layar kunci sesi',
      (await p.evaluate(() => __mi.MI.kunci)) && (await status(p)) === 'kunci' && /Diskusikan dengan kelompokmu/.test(await bawah(p)));
    await p.reload(); await p.waitForTimeout(500);
    rec('M4: muat ulang → sesi kembali ke langkah pindai, tetap terkunci',
      /Pindai/.test(await p.textContent('.sesi-judul')) && (await status(p)) === 'kunci');
    await p.fill('.sesi-kodeguru', 'GURU2'); await utama(p);
    rec('M4: kode misi lain ditolak', await p.evaluate(() => __mi.MI.kunci));
    await p.fill('.sesi-kodeguru', 'guru1'); await utama(p); await tunggu(p);
    rec('M4: GURU1 membuka kunci lewat tombol lama → kembali ke langkah menulis',
      !(await p.evaluate(() => __mi.MI.kunci)) && /Tulis ekspresinya/.test(await p.textContent('.sesi-judul')));
    rec('M4: muat ulang memulihkan tulisan siswa', (await p.inputValue('#jwb')).length > 0);
    await ctx.close();
  }

  // ---------- Periksa teman (misi 7) ----------
  {
    const { p, ctx } = await buka('ar-ekspresi.html', { width: 360, height: 740 });
    await keMisi(p, 6);
    await p.click('#btnSesi'); await tunggu(p);
    await p.evaluate(() => Sesi.kini().ke('pindai')); await tunggu(p);
    rec('M4 misi 7: langkah "Periksa teman", kamera disembunyikan, penghitung teman tampil',
      /Periksa teman/.test(await p.textContent('.sesi-judul')) && await p.isVisible('.sesi #temanBox') &&
      !(await p.isVisible('.sesi #kameraAlat')));
    for (let k = 0; k < 4; k++) await p.click('.sesi [data-adj="sq:1"]');
    for (let k = 0; k < 6; k++) await p.click('.sesi [data-adj="ci:1"]');
    await utama(p);
    rec('M4 misi 7: hitungan teman 4 & 6 → benar', (await status(p)) === 'benar');
    await ctx.close();
  }

  // ---------- Tampilan klasik ----------
  {
    const { p, ctx } = await buka('ar-ekspresi.html');
    await p.click('#opsiGuru summary'); await p.check('#optKlasik');
    rec('M4 klasik: dicentang → alur lama tampil (Pindai, Tulis, Mode bebas)',
      !(await p.evaluate(() => document.body.classList.contains('mode-sesi'))) &&
      await p.isVisible('#cPindai') && await p.isVisible('#btnBebas') && !(await p.isVisible('#btnSesi')));
    await p.fill('#jwb', 'n'); await p.click('#btnSim'); await p.click('#btnPindai'); await p.waitForTimeout(200);
    rec('M4 klasik: alur lama tetap berjalan', /Terbaca/.test(await p.textContent('#fb-pindai')));
    await p.goto(BASE + 'ar-ekspresi.html?klasik=0'); await p.waitForTimeout(300);
    rec('M4 ?klasik=0 → kembali ke sesi terpandu', await p.evaluate(() => document.body.classList.contains('mode-sesi')));
    await ctx.close();
  }

  // =====================================================================
  //                         FASE 3 — MODUL 2
  // =====================================================================
  const judul = p => p.textContent('.sesi-judul');
  const lanjutM2 = async p => { await utama(p); await tunggu(p); };
  const pindaiSimulasi = async p => {
    await p.click('.sesi #btnSim'); await p.waitForTimeout(150);
    await p.click('.sesi #btnDetect'); await p.waitForTimeout(250);
  };
  const POLA_KUNCI = /2\s*p\s*\+\s*2\s*l|2\s*\(\s*p\s*\+\s*l\s*\)/;

  for (const [w, h, nama] of [[360, 740, 'M2 HP 360'], [1366, 768, 'M2 Chromebook 1366']]) {
    const { p, ctx } = await buka('ar-ukur.html', { width: w, height: h });
    rec(nama + ': bawaan = sesi terpandu; kartu langkah klasik & peta tersembunyi',
      await p.evaluate(() => document.body.classList.contains('mode-sesi')) &&
      !(await p.isVisible('#cScan')) && !(await p.isVisible('#trail')) && !(await p.isVisible('#cMeasure')) &&
      await p.isVisible('#btnSesi'));
    const xpAwal = await p.evaluate(() => __g.G.xp);
    await p.click('#btnSesi'); await tunggu(p);
    rec(nama + ': ekspedisi dibuka sebagai sesi 13 langkah (langkah "jelaskan" tidak dihitung)',
      /Langkah 1 dari 13/.test(await nomor(p)));
    rec(nama + ': penghitung 20 menit dipinjam ke bilah atas sesi',
      await p.evaluate(() => !!document.querySelector('.sesi-atas #btnTimer') && !!document.querySelector('.sesi-atas #tmChip')) &&
      await p.isVisible('.sesi-atas #btnTimer'));
    await lanjutM2(p);
    // pilih bangun
    rec(nama + ': langkah "Amati papannya" (pilih)', /Amati papannya/.test(await judul(p)));
    const mKode = await p.evaluate(() => __g.G.gagalUkur + __g.G.gagalKeliling);
    await p.click('.sesi-pilihan[data-i="1"]'); await utama(p);
    const psn = await bawah(p);
    rec(nama + ': pilihan keliru → salah + Petunjuk 1, tanpa membocorkan pilihan benar',
      (await status(p)) === 'salah' && /Petunjuk 1/.test(psn) && !/persegi panjang/.test(psn));
    rec(nama + ': pilihan keliru tidak mencatat apa pun di modul',
      (await p.evaluate(() => __g.G.gagalUkur + __g.G.gagalKeliling)) === mKode);
    await p.click('.sesi-pilihan[data-i="0"]'); await utama(p);
    rec(nama + ': diperbaiki → +8 XP (4 + pemulihan 4)', (await status(p)) === 'benar' && /\+8 XP/.test(await bawah(p)));
    await lanjutM2(p);
    // dugaan
    rec(nama + ': tulis dugaan K dulu, SEBELUM memindai', /Tebak modelnya dulu/.test(await judul(p)) &&
      !(await p.evaluate(() => !!document.querySelector('.sesi #btnDetect'))));
    await p.fill('.sesi-input', 'p+'); await utama(p);
    rec(nama + ': dugaan yang tak terbaca → diminta menulis ulang (bukan salah)', (await status(p)) === 'belum');
    await p.fill('.sesi-input', 'p+l'); await lanjutM2(p);
    rec(nama + ': dugaan tidak dinilai di sini → lanjut ke pindai', /Pindai papannya/.test(await judul(p)) &&
      await p.evaluate(() => !!document.querySelector('.sesi #panggung') && !!document.querySelector('.sesi #sumberAlat')));
    rec(nama + ': tombol "Kunci" lama disembunyikan — sesi yang menguncinya', !(await p.isVisible('.sesi #btnLock')));
    await utama(p);
    rec(nama + ': Periksa sebelum memindai → diminta memindai', (await status(p)) === 'belum' && /Contoh simulasi/.test(await bawah(p)));
    await pindaiSimulasi(p);
    await utama(p);
    const psn2 = await bawah(p);
    rec(nama + ': kamera memeriksa dugaan p+l → salah + Petunjuk 1, model tidak dikunci',
      (await status(p)) === 'salah' && /Petunjuk 1/.test(psn2) && !(await p.evaluate(() => __ar.ST.locked)));
    rec(nama + ': petunjuk tidak memuat rumus kunci', !POLA_KUNCI.test(psn2));
    rec(nama + ': tombol berganti "Perbaiki"', (await p.textContent('.sesi-utama')) === 'Perbaiki');
    await lanjutM2(p);
    rec(nama + ': Perbaiki → kembali ke dugaan, petunjuk terakhir ikut tampil, tulisan lama masih ada',
      /Tebak modelnya dulu/.test(await judul(p)) && /Petunjuk 1/.test(await p.textContent('.sesi-ingat')) &&
      (await p.inputValue('.sesi-input')) === 'p+l');
    await p.fill('.sesi-input', 'p+l+p+l'); await lanjutM2(p);
    await utama(p);
    rec(nama + ': dugaan diperbaiki → kamera mengunci model', (await status(p)) === 'benar' &&
      await p.evaluate(() => __ar.ST.locked) && /Diperbaiki sendiri/.test(await bawah(p)));
    await lanjutM2(p);
    rec(nama + ': langkah "jelaskan" dilompati; model kamera tampil (Langkah 5 dari 13)',
      /Model yang dikunci kamera/.test(await judul(p)) && /Langkah 5 dari 13/.test(await nomor(p)) &&
      await p.isVisible('.sesi #eqK'));
    await lanjutM2(p);
    // ukur
    const r = await p.evaluate(() => __ar.ST.ratio);
    rec(nama + ': ukur p — sisi panjang disorot dengan huruf, bukan warna saja',
      /Ukur sisi panjang/.test(await judul(p)) && await p.evaluate(() => /panjang p/.test(document.querySelector('.sesi-bangun').getAttribute('aria-label'))));
    await p.fill('.sesi-input', String(+(50 * r).toFixed(1))); await lanjutM2(p);
    rec(nama + ': ukur l di layar sendiri', /Ukur sisi lebar/.test(await judul(p)));
    await p.fill('.sesi-input', '10'); await utama(p);
    rec(nama + ': perbandingan tidak cocok → salah, tabel perbandingan tampil di langkah',
      (await status(p)) === 'salah' && await p.isVisible('.sesi #rt'));
    await lanjutM2(p);
    rec(nama + ': Perbaiki → kembali ke ukur p, angkanya masih ada',
      /Ukur sisi panjang/.test(await judul(p)) && (await p.inputValue('.sesi-input')) === String(+(50 * r).toFixed(1)));
    await lanjutM2(p);
    await p.fill('.sesi-input', '50'); await utama(p);
    rec(nama + ': hasil ukur cocok → benar (pemeriksa lama)', (await status(p)) === 'benar' &&
      await p.evaluate(() => __g.G.done.cMeasure === true));
    await lanjutM2(p);
    // keliling
    rec(nama + ': hitung K memakai hasil ukur sendiri', /Masukkan ke modelmu/.test(await judul(p)) && /= 50 cm/.test(await p.textContent('.sesi-teks')));
    await p.fill('.sesi-input', String(+(50 * r + 50).toFixed(1))); await utama(p);
    rec(nama + ': baru dua sisi → salah, umpan balik lama + petunjuk', (await status(p)) === 'salah' &&
      /dua/.test(await bawah(p)) && /Petunjuk 1/.test(await bawah(p)));
    await utama(p);
    await p.fill('.sesi-input', String(+(100 * r + 100).toFixed(1))); await utama(p);
    rec(nama + ': keliling benar', (await status(p)) === 'benar' && !/Langkah 2/.test(await bawah(p)));
    await lanjutM2(p);
    // benda lain
    rec(nama + ': pilih benda lain dengan rumus yang sama', /Uji ulang tanpa kamera/.test(await judul(p)));
    await p.click('.sesi-pilihan[data-i="1"]'); await utama(p);
    rec(nama + ': daun pintu → benar', (await status(p)) === 'benar');
    await lanjutM2(p);
    rec(nama + ': rumus benda lain ditulis TANPA memindai',
      /Rumus daun pintu/.test(await judul(p)) && !(await p.evaluate(() => !!document.querySelector('.sesi #panggung'))));
    await p.fill('.sesi-input', 't+b'); await utama(p);
    rec(nama + ': rumus pintu keliru → Petunjuk 1', (await status(p)) === 'salah' && /Petunjuk 1/.test(await bawah(p)));
    await utama(p);
    await p.fill('.sesi-input', '2t + 2b'); await utama(p);
    rec(nama + ': huruf lain diterima (huruf itu bebas, strukturnya yang tidak)', (await status(p)) === 'benar');
    await lanjutM2(p);
    // refleksi
    rec(nama + ': refleksi "rumus sama, hasil beda"', /Satu pertanyaan terakhir/.test(await judul(p)) && /sama/.test(await p.textContent('.sesi-tanya')));
    await p.fill('.sesi-refleksi', 'Ukuran bendanya berbeda, strukturnya sama.'); await utama(p);
    rec(nama + ': refleksi tercatat', (await status(p)) === 'benar');
    await lanjutM2(p);
    // soal (pilihan)
    rec(nama + ': soal buatan sendiri = langkah pilihan, bisa dilewati',
      /Buat soalmu sendiri/.test(await judul(p)) && await p.isVisible('.sesi-lewati') && await p.isVisible('.sesi #soalJenis'));
    await utama(p);
    rec(nama + ': Periksa tanpa memilih jenis soal → diminta memilih', (await status(p)) === 'belum');
    await p.click('.sesi-lewati'); await tunggu(p);
    // kirim
    rec(nama + ': langkah terakhir = kartu hasil (alat lama dipinjam)', /Kartu hasil untuk guru/.test(await judul(p)) &&
      await p.isVisible('.sesi #btnKartu'));
    await utama(p);
    rec(nama + ': Selesai sebelum kartu dibuat → diminta membuat kartu', (await status(p)) === 'belum');
    await p.click('.sesi #btnKartu'); await p.waitForTimeout(700);
    rec(nama + ': kartu dibuat dengan pemeriksa lama, pratinjau tampil', await p.isVisible('.sesi #kartuLihat'));
    await lanjutM2(p);
    const ring = await p.textContent('.sesi-isi');
    const xpModul = await p.evaluate(() => __g.G.xp);
    rec(nama + ': ringkasan — ekspedisi selesai, langkah diperbaiki dihitung',
      /Ekspedisi selesai/.test(ring) && /diperbaiki sendiri/.test(ring));
    rec(nama + ': XP ringkasan = jejak yang bertambah selama sesi', ring.includes('+' + (xpModul - xpAwal)), (xpModul - xpAwal) + '');
    await lanjutM2(p);
    rec(nama + ': kembali ke beranda; penghitung waktu kembali ke kepala halaman; tawaran ekspedisi baru',
      await p.evaluate(() => !document.querySelector('.sesi') && !!document.querySelector('header #btnTimer')) &&
      /Ekspedisi baru/.test(await p.textContent('#btnSesi')));
    await ctx.close();
  }

  // ---------- tiga dugaan keliru → bandingkan dengan model kamera ----------
  {
    const { p, ctx } = await buka('ar-ukur.html', { width: 360, height: 740 });
    await p.click('#btnSesi'); await tunggu(p);
    await p.evaluate(() => Sesi.kini().ke('dugaan')); await tunggu(p);
    await p.fill('.sesi-input', 'p+l'); await lanjutM2(p);
    await pindaiSimulasi(p);
    const pesan = [];
    for (let k = 0; k < 3; k++) {
      await utama(p); pesan.push(await bawah(p));
      if (k < 2) { await lanjutM2(p); await lanjutM2(p); }
    }
    rec('M2 dugaan: petunjuk 1 dan 2 tidak memuat rumus kunci', !POLA_KUNCI.test(pesan[0]) && !POLA_KUNCI.test(pesan[1]) &&
      /Petunjuk 2/.test(pesan[1]));
    await lanjutM2(p);
    rec('M2 dugaan: keliru ke-3 → langkah "Bandingkan dengan model kamera", model kamera tampil',
      /Bandingkan dengan model kamera/.test(await judul(p)) && await p.isVisible('.sesi #tebakModel') && await p.isVisible('.sesi #inJelas'));
    await utama(p);
    rec('M2 jelaskan: kosong → diminta menulis', (await status(p)) === 'belum');
    await p.fill('.sesi #inJelas', 'Aku lupa dua sisi lainnya.'); await utama(p);
    rec('M2 jelaskan: tercatat → model dikunci', (await status(p)) === 'benar' && await p.evaluate(() => __ar.ST.locked) &&
      await p.evaluate(() => __ar.ST.jejak.tebak.jelas.length > 0));
    await lanjutM2(p);
    rec('M2 jelaskan: lalu lanjut ke model kamera', /Model yang dikunci kamera/.test(await judul(p)));
    // muat ulang di tengah sesi → gambar hilang → kembali ke pindai
    await lanjutM2(p);
    await p.fill('.sesi-input', '120'); await lanjutM2(p);
    await p.reload(); await p.waitForTimeout(600);
    rec('M2 muat ulang: sesi terbuka lagi, kembali ke pindai karena gambar papan tidak disimpan',
      /Pindai papannya/.test(await judul(p)) && /Gambar papannya belum ada/.test(await p.textContent('.sesi-balon')));
    rec('M2 muat ulang: angka ukur p masih tersimpan',
      await p.evaluate(() => Sesi.kini().catatan('ukurP').isi === '120'));
    await ctx.close();
  }

  // ---------- opsi guru: tanpa wajib tebak ----------
  {
    const { p, ctx } = await buka('ar-ukur.html?tebak=0');
    await p.click('#btnSesi'); await tunggu(p);
    rec('M2 ?tebak=0: langkah dugaan & jelaskan tidak dihitung (12 langkah)', /dari 12/.test(await nomor(p)));
    await lanjutM2(p);
    await p.click('.sesi-pilihan[data-i="0"]'); await utama(p); await lanjutM2(p);
    rec('M2 ?tebak=0: langsung ke pindai', /Pindai papannya/.test(await judul(p)));
    await pindaiSimulasi(p); await utama(p);
    rec('M2 ?tebak=0: Periksa langsung mengunci model', (await status(p)) === 'benar' && await p.evaluate(() => __ar.ST.locked));
    await ctx.close();
  }

  // ---------- bahasa lain → Tampilan klasik ----------
  {
    const { p, ctx } = await buka('ar-ukur.html');
    await p.click('#btnSesi'); await tunggu(p);
    await p.evaluate(() => JEJAK_BHS.pilih('en')); await p.waitForTimeout(250);
    rec('M2 bahasa Inggris: sesi ditutup, halaman memakai alur klasik',
      await p.evaluate(() => !document.querySelector('.sesi') && !document.body.classList.contains('mode-sesi')) &&
      await p.isVisible('#cScan') && await p.isVisible('header #btnTimer'));
    await ctx.close();
  }

  // ---------- Tampilan klasik ----------
  {
    const { p, ctx } = await buka('ar-ukur.html');
    await p.click('#opsiGuru summary'); await p.check('#optKlasik');
    rec('M2 klasik: dicentang → alur lama tampil (peta, Pindai, Ukur)',
      !(await p.evaluate(() => document.body.classList.contains('mode-sesi'))) &&
      await p.isVisible('#trail') && await p.isVisible('#cScan') && !(await p.isVisible('#btnSesi')));
    await p.click('#btnSim'); await p.waitForTimeout(150); await p.click('#btnDetect'); await p.waitForTimeout(250);
    rec('M2 klasik: alur lama tetap berjalan (tebak model muncul)', await p.isVisible('#tebakBox'));
    await p.goto(BASE + 'ar-ukur.html?klasik=0'); await p.waitForTimeout(300);
    rec('M2 ?klasik=0 → kembali ke sesi terpandu', await p.evaluate(() => document.body.classList.contains('mode-sesi')));
    await ctx.close();
  }

  // =====================================================================
  //                         FASE 4 — MODUL 1
  // =====================================================================
  const U1 = async p => { await utama(p); await tunggu(p); };
  const judul1 = p => p.textContent('.sesi-judul');
  const keping = async (p, t) => {
    const daftar = await p.$$('.sesi-stok .sesi-keping');
    for (const k of daftar) if ((await k.textContent()) === t) { await k.click(); return; }
  };

  for (const [w, h, nama] of [[360, 740, 'M1 HP 360'], [1366, 768, 'M1 Chromebook 1366']]) {
    const { p, ctx } = await buka('jejak-aljabar.html', { width: w, height: h });
    rec(nama + ': bawaan = sesi terpandu; Pos 1–3 dan peta pos tersembunyi, daftar 4 sesi tampil',
      await p.evaluate(() => document.body.classList.contains('mode-sesi')) &&
      !(await p.isVisible('#p1')) && !(await p.isVisible('#nav')) && (await p.$$('.sesiitem')).length === 4);
    rec(nama + ': sesi 2–4 terkunci sampai sesi sebelumnya selesai (lambang 🔒 + teks)',
      await p.evaluate(() => [...document.querySelectorAll('.sesiitem')].map(b => b.disabled).join()) === 'false,true,true,true' &&
      /🔒/.test(await p.textContent('[data-sesi="1"]')));
    rec(nama + ': daftar sesi tidak melebar keluar layar',
      await p.evaluate(() => [...document.querySelectorAll('.sesiitem')].every(b => b.scrollWidth <= b.clientWidth + 1)));
    await p.click('[data-sesi="0"]'); await tunggu(p);
    rec(nama + ': sesi 1 "Memberi nama" dibuka, 6 langkah', /Langkah 1 dari 6/.test(await nomor(p)));
    await U1(p);
    rec(nama + ': 1.1 ditulis di layar langkah', /Beri nama/.test(await judul1(p)));
    await p.fill('.sesi-input', 'kotak'); await utama(p);
    rec(nama + ': 1.1 "kotak" → salah, pemeriksa lama mencatat M1 + Petunjuk 1',
      (await status(p)) === 'salah' && /M1/.test(await bawah(p)) && /Petunjuk 1/.test(await bawah(p)) &&
      await p.evaluate(() => __g.S.flags.M1 === 'flag'));
    await utama(p);
    await p.fill('.sesi-input', 'x'); await utama(p);
    rec(nama + ': 1.1 huruf bebas → benar, diperbaiki sendiri', (await status(p)) === 'benar' && /Diperbaiki sendiri/.test(await bawah(p)) &&
      await p.evaluate(() => __g.S.letter === 'x'));
    await U1(p);
    rec(nama + ': keranjang lama dipinjam ke layar langkah', await p.evaluate(() => !!document.querySelector('.sesi #keranjang')));
    await utama(p);
    rec(nama + ': Periksa sebelum membuka kotak → diminta membuka', (await status(p)) === 'belum');
    await p.click('.sesi #openBox'); await U1(p);
    rec(nama + ': keranjang dikembalikan ke tempatnya setelah langkah ditinggalkan',
      await p.evaluate(() => document.getElementById('keranjang').closest('#c12') !== null));
    const total = await p.evaluate(() => __g.S.nBox * __g.S.subVal + __g.S.nLoose);
    const salah = await p.evaluate(() => (__g.S.nBox + __g.S.nLoose) * __g.S.subVal);
    await p.fill('.sesi-input', String(salah)); await utama(p);
    rec(nama + ': 1.3 ikan satuan ikut dikali → salah (M2), petunjuk tanpa angka jawaban',
      (await status(p)) === 'salah' && /M2/.test(await bawah(p)) && !(await bawah(p)).includes(String(total)));
    await utama(p);
    await p.fill('.sesi-input', String(total)); await utama(p);
    rec(nama + ': 1.3 benar', (await status(p)) === 'benar');
    await U1(p);
    const flags = await p.evaluate(() => JSON.stringify(__g.S.flags));
    await p.click('.sesi-pilihan[data-i="0"]'); await utama(p);
    rec(nama + ': pilihan "angka rahasia" keliru → salah, TANPA kode M', (await status(p)) === 'salah' &&
      (await p.evaluate(() => JSON.stringify(__g.S.flags))) === flags && !/M6/.test(await bawah(p)));
    await p.click('.sesi-pilihan[data-i="1"]'); await utama(p); await U1(p);
    rec(nama + ': 1.4 jelaskan 3k (refleksi dinilai mesin diagnostik lama)', /Jelaskan/.test(await judul1(p)));
    await p.fill('.sesi-refleksi', '3k artinya banyak ikan di dalam 3 kotak, yaitu 3 kali isi satu kotak'); await utama(p);
    rec(nama + ': 1.4 benar → kegiatan q14 selesai di modul', (await status(p)) === 'benar' && await p.evaluate(() => !!__g.S.done.q14));
    await U1(p);
    rec(nama + ': ringkasan sesi 1', /Memberi nama selesai/.test(await p.textContent('.sesi-isi')));
    await U1(p);
    rec(nama + ': kembali ke daftar; sesi 2 kini terbuka, sesi 1 bertanda ✓',
      !(await p.evaluate(() => document.querySelector('[data-sesi="1"]').disabled)) && /✓/.test(await p.textContent('[data-sesi="0"]')));
    await ctx.close();
  }

  // ---------- sesi 2: susun keping, 1.2, 1.5 ----------
  {
    const { p, ctx } = await buka('jejak-aljabar.html', { width: 360, height: 740 });
    await p.evaluate(() => { __g.S.letter = 'n'; __g.S.q11ok = true; __g.G.openAll = true; __sesi1.renderBeranda(); });
    await p.click('[data-sesi="1"]'); await tunggu(p); await U1(p);
    rec('M1 sesi 2: susun ekspresi dengan keping', /Susun ekspresinya/.test(await judul1(p)));
    const flags = await p.evaluate(() => JSON.stringify(__g.S.flags));
    await keping(p, '7'); await keping(p, 'n'); await utama(p);
    rec('M1 sesi 2: susunan 7n → salah dengan uji angka, TANPA kode M',
      (await status(p)) === 'salah' && /70/.test(await bawah(p)) && (await p.evaluate(() => JSON.stringify(__g.S.flags))) === flags);
    await utama(p);
    await p.click('.sesi-papan .sesi-keping'); await p.click('.sesi-papan .sesi-keping');
    await keping(p, '3'); await keping(p, 'n'); await keping(p, '+'); await keping(p, '4'); await utama(p);
    rec('M1 sesi 2: 3n + 4 → benar, +10 XP (pemulihan)', (await status(p)) === 'benar' && /\+10 XP/.test(await bawah(p)));
    await U1(p);
    await p.click('.sesi [data-adj="box:1"]');
    await p.fill('.sesi-input', '3n+5'); await utama(p);
    rec('M1 sesi 2: 1.2 memakai keranjang yang diubah sendiri (3 kotak) → benar', (await status(p)) === 'benar' &&
      await p.evaluate(() => !!__g.S.done.q12));
    await U1(p);
    await p.fill('.sesi-input', '162p'); await utama(p);
    const ps = await bawah(p);
    rec('M1 sesi 2: 1.5 "162p" → salah (M2); petunjuk tidak memuat 2p + 160',
      (await status(p)) === 'salah' && /M2/.test(ps) && !/Petunjuk[^]*2p\s*\+\s*160/.test(ps));
    await utama(p);
    await p.fill('.sesi-input', '2p + 160'); await utama(p);
    rec('M1 sesi 2: 1.5 benar', (await status(p)) === 'benar');
    await ctx.close();
  }

  // ---------- batas 3× + kunci guru GURU + nomor pos ----------
  {
    const { p, ctx } = await buka('jejak-aljabar.html', { width: 360, height: 740 });
    await p.click('[data-sesi="0"]'); await tunggu(p); await U1(p);
    for (const v of ['kotak', '12', 'ab']) { await p.fill('.sesi-input', v); await utama(p); if (v !== 'ab') await utama(p); }
    rec('M1 kunci: 3 kesalahan → terkunci, diminta diskusi lalu kode guru',
      (await status(p)) === 'kunci' && /Kesempatan habis/.test(await bawah(p)) && await p.isVisible('.sesi-kodeguru'));
    await p.reload(); await p.waitForTimeout(500);
    rec('M1 kunci: tetap terkunci setelah muat ulang', (await status(p)) === 'kunci');
    await p.fill('.sesi-kodeguru', 'GURU2'); await utama(p);
    rec('M1 kunci: kode pos lain (GURU2) ditolak', (await status(p)) === 'kunci' && /belum tepat/.test(await bawah(p)));
    await p.fill('.sesi-kodeguru', 'guru1'); await utama(p);
    rec('M1 kunci: GURU1 (Pos 1) membuka kunci', (await status(p)) !== 'kunci' && await p.isVisible('.sesi-input'));
    await ctx.close();
  }

  // ---------- sesi 3: neraca, Satu bereaksi ----------
  {
    const { p, ctx } = await buka('jejak-aljabar.html', { width: 360, height: 740 });
    await p.evaluate(() => { __g.G.openAll = true; __sesi1.renderBeranda(); });
    await p.click('[data-sesi="2"]'); await tunggu(p); await U1(p);
    rec('M1 sesi 3: neraca dipinjam ke layar langkah', await p.evaluate(() => !!document.querySelector('.sesi #neracaAlat')) &&
      await p.isVisible('#reaksiSatu'));
    await p.click('.sesi [data-op="trapL"]'); await p.waitForTimeout(150);
    rec('M1 sesi 3: neraca miring → Satu bereaksi (balon & tepat di bawah neraca)',
      /miring/.test(await p.textContent('.sesi-balon')) && /miring/.test(await p.textContent('#reaksiSatu')));
    await p.waitForTimeout(1800);
    await utama(p);
    rec('M1 sesi 3: Periksa sebelum n sendirian → belum (bukan salah)', (await status(p)) === 'belum');
    await p.click('.sesi [data-op="sub2"]'); await p.waitForTimeout(100);
    rec('M1 sesi 3: operasi kedua ruas → Satu: masih seimbang', /seimbang/.test(await p.textContent('#reaksiSatu')));
    await p.click('.sesi [data-op="div3"]'); await p.waitForTimeout(100);
    await utama(p);
    rec('M1 sesi 3: n = 8 → benar, kegiatan neraca selesai di modul', (await status(p)) === 'benar' &&
      await p.evaluate(() => !!__g.S.done.scale) && /sendirian/.test(await p.textContent('#reaksiSatu')));
    await U1(p);
    rec('M1 sesi 3: reaksi dibersihkan saat langkah ditinggalkan', !(await p.$('#reaksiSatu')));
    const flags = await p.evaluate(() => JSON.stringify(__g.S.flags));
    await p.click('.sesi-pilihan[data-i="0"]'); await utama(p);
    rec('M1 sesi 3: "pindah ruas" dipilih → salah TANPA kode M', (await status(p)) === 'salah' &&
      (await p.evaluate(() => JSON.stringify(__g.S.flags))) === flags);
    await p.click('.sesi-pilihan[data-i="2"]'); await utama(p); await U1(p);
    await p.fill('.sesi-input', '11'); await utama(p);
    rec('M1 sesi 3: 2.2 benar (11 lembar)', (await status(p)) === 'benar');
    await U1(p);
    await p.fill('.sesi-input', '(25000-B)/2000'); await utama(p);
    const ps = await bawah(p);
    rec('M1 sesi 3: rumus terbalik keliru → M5; petunjuk tidak memuat rumus kunci',
      (await status(p)) === 'salah' && /M5/.test(ps) && !/\(\s*B\s*[−-]\s*25000\s*\)/.test(ps));
    await ctx.close();
  }

  // ---------- sesi 4: Budi (bukan Satu) ----------
  {
    const { p, ctx } = await buka('jejak-aljabar.html', { width: 1366, height: 768 });
    await p.evaluate(() => { __g.G.openAll = true; __sesi1.renderBeranda(); });
    await p.click('[data-sesi="3"]'); await tunggu(p);
    rec('M1 sesi 4: Budi tampil sebagai tokoh sendiri, terpisah dari Satu',
      await p.isVisible('.sesi-isi .sesi-budi') && !/Budi:/.test(await p.textContent('.sesi-balon')));
    await U1(p);
    await p.click('.sesi-pilihan[data-i="0"]'); await utama(p);
    rec('M1 sesi 4: bantahan lemah → salah + arahan, tanpa kode M', (await status(p)) === 'salah' && !/M3/.test(await bawah(p)));
    await p.click('.sesi-pilihan[data-i="1"]'); await utama(p); await U1(p);
    rec('M1 sesi 4: debat — percakapan lama dipinjam, tombol utama "Kirim ke Budi"',
      await p.evaluate(() => !!document.querySelector('.sesi #chat')) && (await p.textContent('.sesi-utama')) === 'Kirim ke Budi' &&
      !(await p.isVisible('.sesi #budiSend')));
    for (const t of ['kedua ruas bernilai sama, seimbang', 'urutannya boleh dibalik, sama saja']) {
      await p.fill('.sesi #budiIn', t); await utama(p);
    }
    rec('M1 sesi 4: Budi menerima poin satu per satu', (await status(p)) === 'belum' && /2 dari 3/.test(await bawah(p)));
    await p.fill('.sesi #budiIn', 'kalau n = 8 ruas kiri 3 x 8 + 2 = 26 dan ruas kanan 26'); await utama(p);
    rec('M1 sesi 4: bukti angka → Budi berubah pikiran, kegiatan selesai di modul', (await status(p)) === 'benar' &&
      await p.evaluate(() => !!__g.S.done.budi_eq));
    await U1(p);
    rec('M1 sesi 4: lanjut ke topik kedua (2 + 3n)', /keyakinan lain/.test(await judul1(p)));
    await ctx.close();
  }

  // ---------- muat ulang, Pos 4, klasik, bahasa ----------
  {
    const { p, ctx } = await buka('jejak-aljabar.html', { width: 360, height: 740 });
    await p.click('[data-sesi="0"]'); await tunggu(p); await U1(p);
    await p.reload(); await p.waitForTimeout(500);
    rec('M1 muat ulang: sesi terbuka lagi di langkah terakhir', /Beri nama/.test(await judul1(p)));
    await p.click('.sesi-keluar'); await tunggu(p);
    rec('M1 keluar: daftar menawarkan "Lanjutkan"', /Lanjutkan/.test(await p.textContent('[data-sesi="0"]')));
    await p.goto(BASE + 'jejak-aljabar.html#panelGuru'); await p.waitForTimeout(400);
    rec('M1 tautan #panelGuru tidak membuka sesi yang tersimpan; Panel Guru tampil',
      !(await p.$('.sesi')) && await p.isVisible('#panelGuru'));
    await p.goto(BASE + 'jejak-aljabar.html'); await p.waitForTimeout(400);
    await p.click('.sesi-keluar'); await tunggu(p);
    await p.click('#btnKePeta'); await p.waitForTimeout(200);
    rec('M1 Pos 4 tetap halaman biasa: Peta Miskonsepsi & Panel Guru', await p.isVisible('#mgrid') && await p.isVisible('#btnBaca'));
    await p.check('#optKlasik');
    rec('M1 klasik (Panel Guru): dicentang → Pos & peta lama tampil, daftar sesi kosong',
      !(await p.evaluate(() => document.body.classList.contains('mode-sesi'))) && await p.isVisible('#nav') &&
      (await p.evaluate(() => document.getElementById('sesiDaftar').innerHTML)) === '');
    await p.goto(BASE + 'jejak-aljabar.html?klasik=0'); await p.waitForTimeout(300);
    rec('M1 ?klasik=0 → kembali ke sesi terpandu', await p.evaluate(() => document.body.classList.contains('mode-sesi')));
    await p.evaluate(() => { const k = Sesi.kini(); if (k) k.tutup(); JEJAK_BHS.pilih('en'); }); await p.waitForTimeout(250);
    rec('M1 bahasa Inggris: alur klasik, daftar sesi (teks Indonesia) dikosongkan',
      !(await p.evaluate(() => document.body.classList.contains('mode-sesi'))) && await p.isVisible('#p1') &&
      (await p.evaluate(() => document.getElementById('sesiDaftar').innerHTML)) === '');
    await ctx.close();
  }

  rec('tanpa error di konsol', errs.length === 0, errs.slice(0, 3).join(' | '));
  await browser.close();
  console.log(R.join('\n'));
  const gagal = R.filter(r => r.startsWith('**FAIL')).length;
  console.log('\nGAGAL: ' + gagal + ' / ' + R.length);
})();
