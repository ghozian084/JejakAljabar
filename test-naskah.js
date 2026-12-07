/* =====================================================================
   UJI KLAIM NASKAH BETC 2026 (Fase 3) — satu uji eksplisit per klaim.
   Uji rinci tiap fitur tetap di test-revisi.js, test-ar.js, test.js;
   berkas ini memastikan setiap kalimat naskah punya bukti yang berjalan,
   di MODE LOMBA dan TANPA JARINGAN (semua permintaan ke luar ditolak).
   ===================================================================== */
const { chromium } = require('playwright');
const BASE = "file://" + __dirname + "/";

(async () => {
  const b = await chromium.launch();
  const R = []; const rec = (n, ok, x) => R.push((ok ? 'PASS  ' : '**FAIL**  ') + n + (x ? '  → ' + x : ''));
  async function buka(f, init) {
    const ctx = await b.newContext();
    await ctx.addInitScript(() => { window.JEJAK_KLASIK = true; });
    if (init) await ctx.addInitScript(init);
    await ctx.setOffline(true);                       // klaim luring: tanpa jaringan sama sekali
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(BASE + f); await p.waitForTimeout(400);
    return { p, ctx, errs };
  }

  // ===== 1. Modul 2 · Tebak Model =====
  {
    const { p, ctx, errs } = await buka('ar-ukur.html');
    await p.click('#btnSim'); await p.waitForTimeout(150); await p.click('#btnDetect'); await p.waitForTimeout(150);
    rec('N1 M2: "Kunci & buat model" nonaktif sebelum siswa mengetik dugaan', await p.$eval('#btnLock', e => e.disabled));
    const setara = await p.evaluate(() => ['2p+2l', '2(p+l)', 'p+l+p+l', 'l+p+l+p', '2*l+2*p', '(p+l)*2', '2a+2b']
        .map(t => [t, tebakCocok(t)]));
    rec('N1 M2: bentuk ekuivalen diterima (uji substitusi nilai acak)', setara.every(x => x[1] === true), JSON.stringify(setara));
    const keliru = await p.evaluate(() => ['p+l', '2p+l', 'p*l', '4p'].map(t => tebakCocok(t)));
    rec('N1 M2: bentuk tidak ekuivalen ditolak', keliru.every(x => x === false));
    rec('N1 M2: tanpa eval / new Function di halaman', !/\beval\(|new Function/.test(
        require('fs').readFileSync(__dirname + '/ar-ukur.html', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')));
    await p.fill('#inTebak', 'p+l'); await p.click('#btnTebak');
    const h1 = await p.textContent('#fb-tebak');
    await p.fill('#inTebak', 'p+p+l'); await p.click('#btnTebak');
    const h2 = await p.textContent('#fb-tebak');
    rec('N1 M2: salah ke-1 → "Bangun ini punya 4 sisi, sudahkah semua masuk rumusmu?"', /4 sisi.*Sudahkah semua sisi masuk rumusmu/.test(h1), h1);
    rec('N1 M2: salah ke-2 → "Sisi berhadapan sama panjang, ada berapa p dan l?"', /berhadapan sama panjang.*Ada berapa sisi p dan l/.test(h2), h2);
    rec('N1 M2: petunjuk tidak memuat rumus jawaban', ![h1, h2].some(h => /2\s*p\s*\+\s*2\s*l|2\s*\(\s*p\s*\+\s*l\s*\)/.test(h)));
    rec('N1 M2: kunci tetap nonaktif selama dugaan belum cocok', await p.$eval('#btnLock', e => e.disabled));
    await p.fill('#inTebak', '2(p+l)'); await p.click('#btnTebak');
    rec('N1 M2: dugaan diperbaiki → kunci aktif', !(await p.$eval('#btnLock', e => e.disabled)));
    await p.click('#btnLock'); await p.waitForTimeout(150);
    // uji ulang: benda baru
    await p.click('#btnSim'); await p.waitForTimeout(150); await p.click('#btnDetect'); await p.waitForTimeout(150);
    rec('N1 M2: "Uji ulang" (benda baru) diawali tebak rumus lagi', await p.$eval('#btnLock', e => e.disabled) &&
        await p.isVisible('#inTebak') && (await p.inputValue('#inTebak')) === '');
    await p.fill('#inTebak', '2p+2l'); await p.click('#btnTebak'); await p.click('#btnLock'); await p.waitForTimeout(150);

    // ===== 2. validasi rasio sisi =====
    const r = await p.evaluate(() => window.__ar.ST.ratio);
    await p.fill('#inP', String(+(50 * r).toFixed(1))); await p.fill('#inL', '50'); await p.click('#btnCheck');
    const fbU = (await p.isVisible('#rt')) ? await p.textContent('#rt') : '';
    rec('N2 M2: perbandingan sisi kamera vs hasil ukur siswa tampil', fbU.includes('Perbandingan menurut kamera') &&
        fbU.includes('Perbandingan menurut ukuranmu'), fbU.slice(0, 80));
    rec('N1–2 M2: tanpa error (luring)', errs.length === 0, errs.join('|'));
    await ctx.close();
  }

  // ===== 3. Modul 4 · tulis dulu, lalu pindai (misi 1 = "Kamera membaca") =====
  {
    const { p, ctx, errs } = await buka('ar-ekspresi.html');
    const urut = await p.evaluate(() => {
      const j = document.getElementById('cJawab'), q = document.getElementById('cPindai');
      return !!(j.compareDocumentPosition(q) & Node.DOCUMENT_POSITION_FOLLOWING);
    });
    rec('N3 M4: misi "Kamera membaca" — kartu Tulis di atas kartu Pindai', urut);
    await p.click('#btnSim'); await p.waitForTimeout(200);
    await p.click('#btnPindai'); await p.waitForTimeout(150);
    rec('N3 M4: memindai sebelum menulis ditolak (siswa menulis DULU)', (await p.textContent('#fb-pindai')).includes('Tulis dulu'));
    await p.fill('#jwb', '2n+3'); await p.click('#btnPindai'); await p.waitForTimeout(300);
    await p.evaluate(() => { window.__ae.ST.sq = 0; window.__ae.ST.ci = 0; });
    for (let i = 0; i < 2; i++) await p.click('[data-adj="sq:1"]');
    for (let i = 0; i < 3; i++) await p.click('[data-adj="ci:1"]');      // hitungan manual (mode cadangan)
    await p.fill('#jwb', '3n+3'); await p.click('#btnCek'); await p.waitForTimeout(100);
    const fbJ = await p.textContent('#fb-jawab');
    rec('N3 M4: umpan balik salah = petunjuk "Jumlah kotak di ekspresimu belum sama dengan di meja"',
        fbJ.includes('Jumlah kotak di ekspresimu belum sama dengan di meja'), fbJ.slice(0, 90));
    rec('N3 M4: petunjuk tidak menyebut jawaban', !/seharusnya|2n ?\+ ?3/.test(fbJ));
    await p.fill('#jwb', '2n+4'); await p.click('#btnCek'); await p.waitForTimeout(80);
    await p.fill('#jwb', '5n'); await p.click('#btnCek'); await p.waitForTimeout(120);
    rec('N3 M4: batas 3× Periksa per misi → terkunci', (await p.isVisible('#kunciBox')) &&
        await p.$eval('#btnCek', e => e.disabled));
    await p.fill('#inKodeGuru', 'GURU1'); await p.click('#btnBukaKunci'); await p.waitForTimeout(100);
    rec('N3 M4: guru membuka kunci dengan GURU + nomor misi', !(await p.isVisible('#kunciBox')));
    rec('N3 M4: tanpa error (luring)', errs.length === 0, errs.join('|'));
    await ctx.close();
  }

  // ===== 4–5. Modul 1 · Peta Miskonsepsi & Debat Budi =====
  {
    const { p, ctx, errs } = await buka('jejak-aljabar.html');
    await p.click('#bukaSemua'); await p.waitForTimeout(200);
    await p.click('[data-go="p3"]'); await p.waitForTimeout(250);
    const kirim = async t => { await p.fill('#budiIn', t); await p.click('#budiSend'); await p.waitForTimeout(260); };
    await kirim('Menurutku itu benar saja pokoknya');
    rec('N5 M1: Budi menanggapi tanpa jaringan (mesin aturan)', (await p.$$('.msg.budi .bub')).length >= 2);
    rec('N5 M1: pengaturan kunci API tidak tampil di mode lomba', !(await p.isVisible('details.aicfg')));
    await kirim('Tanda sama dengan artinya kedua ruas bernilai sama, bukan perintah hitung.');
    await kirim('Karena sama, urutannya boleh dibalik, tidak masalah mau kiri atau kanan.');
    await kirim('Buktinya n = 8 maka 3 x 8 + 2 = 26 dan ruas kanan juga 26.');
    rec('N5 M1: Budi bisa diyakinkan (3 konsep)', (await p.$$eval('#pips .pip.on', n => n.length)) === 3);
    const ucap = await p.$$eval('.msg.budi .bub', n => n.map(x => x.textContent).join(' | '));
    rec('N5 M1: Budi tidak memberi jawaban akhir (tidak ada "jawabannya adalah", "jawaban yang benar")',
        !/jawabannya adalah|jawaban yang benar|jawaban benarnya/i.test(ucap));
    const petunjuk = await p.$$eval('.msg.sys .bub', n => n.map(x => x.textContent).join(' | '));
    rec('N5 M1: petunjuk debat berupa pertanyaan pancingan, bukan jawaban', !/jawabannya adalah/i.test(petunjuk));
    await p.click('[data-go="p4"]'); await p.waitForTimeout(250);
    rec('N4 M1: Pos 4 — Peta Miskonsepsi menampilkan enam kode M1–M6', (await p.$$eval('#mgrid .mcard', n => n.length)) === 6);
    rec('N4 M1: Pos 4 — panel guru terisi', (await p.textContent('#teacherPanel')).length > 20);
    await p.click('#btnDemo'); await p.click('#btnBaca'); await p.waitForTimeout(250);
    rec('N4 M1: Panel Guru — peta satu kelas terbentuk dari contoh kelas', (await p.textContent('#kelasOut')).length > 40);
    rec('N4–5 M1: tanpa error (luring)', errs.length === 0, errs.join('|'));
    await ctx.close();
  }

  await b.close();
  R.forEach(r => console.log(r));
  console.log('\nGAGAL: ' + R.filter(r => r.startsWith('**FAIL**')).length + ' / ' + R.length);
})();
