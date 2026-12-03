const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

/* Sesi terpandu — kerangka bersama (sesi.js + sesi.css).
   Fase 1 diuji lewat halaman contoh sesi-contoh.html: ketujuh jenis langkah,
   layar HP 360 px dan Chromebook 1366 px, Tampilan klasik, pulih setelah
   muat ulang, batas 3× + kunci guru, petunjuk yang tidak membocorkan
   jawaban, XP pemulihan, penyimpanan yang ditolak, dan salinan yang sama
   persis dengan sumbernya. */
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

  rec('tanpa error di konsol', errs.length === 0, errs.slice(0, 3).join(' | '));
  await browser.close();
  console.log(R.join('\n'));
  const gagal = R.filter(r => r.startsWith('**FAIL')).length;
  console.log('\nGAGAL: ' + gagal + ' / ' + R.length);
})();
