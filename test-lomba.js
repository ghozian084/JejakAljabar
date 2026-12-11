/* =====================================================================
   UJI MODE LOMBA (BETC 2026) — config.js, tautan, luring, Salin kode,
   empat aspek menu utama, identitas tanpa login, "computer vision".
   Bagian luring menjalankan peladen lokal (python3 -m http.server) karena
   service worker tidak berjalan dari file://.
   ===================================================================== */
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const BASE = "file://" + __dirname + "/";
const HALAMAN = ['index.html', 'jejak-aljabar.html', 'ar-ukur.html', 'latihan.html', 'ar-ekspresi.html', 'sesi-contoh.html'];

(async () => {
  const b = await chromium.launch();
  const R = []; const rec = (n, ok, x) => R.push((ok ? 'PASS  ' : '**FAIL**  ') + n + (x ? '  → ' + x : ''));

  // ================= statis: sumber =================
  const cfg = fs.readFileSync(__dirname + '/config.js', 'utf8');
  rec('config.js berisi const MODE_LOMBA = true;', /const MODE_LOMBA = true;/.test(cfg));
  const pkg = fs.readFileSync(__dirname + '/package.json', 'utf8');
  rec('build menyalin config.js dan sw.js ke public/', pkg.includes('config.js sw.js public/'));
  for (const f of HALAMAN) {
    const s = fs.readFileSync(__dirname + '/' + f, 'utf8');
    rec(f + ': memuat config.js', s.includes('<script src="config.js"></script>'));
    const luar = (s.match(/https?:\/\/[^\s"'<>)]+/g) || []).filter(u =>
      !u.startsWith('http://www.w3.org/') && !u.startsWith('https://api.anthropic.com/'));
    rec(f + ': tidak ada alamat domain lain di sumber (selain namespace SVG dan mode model bahasa yang dimatikan)',
        luar.length === 0, luar.slice(0, 3).join(' '));
    rec(f + ': tidak ada pustaka atau font dari CDN', !/<script[^>]+src="https?:|<link[^>]+href="https?:|@import\s+url\(["']?https?:/.test(s));
  }

  // ================= setiap halaman: tautan & permintaan =================
  for (const f of HALAMAN) {
    const ctx = await b.newContext();
    await ctx.addInitScript(() => { window.JEJAK_KLASIK = true; });
    const p = await ctx.newPage();
    const errs = [], keluar = [];
    p.on('pageerror', e => errs.push(e.message));
    p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    p.on('request', r => { if (!/^(file|blob|data):/.test(r.url())) keluar.push(r.url()); });
    await p.goto(BASE + f); await p.waitForTimeout(400);
    rec(f + ': mode lomba aktif (JEJAK_LOMBA, kelas mode-lomba)', await p.evaluate(() =>
        window.JEJAK_LOMBA === true && document.documentElement.classList.contains('mode-lomba')));
    const tautan = await p.$$eval('a[href]', as => as.filter(a => a.offsetParent !== null || a.getClientRects().length)
        .map(a => ({ h: new URL(a.getAttribute('href'), location.href).href, t: a.getAttribute('target') || '' })));
    const asing = tautan.filter(a => !/^(file:|blob:|data:)/.test(a.h) || a.t === '_blank');
    rec(f + ': tidak ada tautan ke domain lain / tab baru', asing.length === 0, JSON.stringify(asing.slice(0, 2)));
    const teks = await p.evaluate(() => document.body.innerText);
    rec(f + ': teks tampak tidak menyebut "AR" / "Augmented Reality"', !/\bAR\b|Augmented Reality/.test(teks),
        (teks.match(/.{0,20}(\bAR\b|Augmented Reality).{0,20}/) || [''])[0]);
    // Fase 2.7: tidak ada penyebutan lomba lain di teks tampak (versi arsip menyebut KMPM 2026)
    const lain = teks.match(/.{0,30}(KMPM|HIMATIKA|Gema Mahasiswa|Kompetisi Media).{0,20}/);
    rec(f + ': teks tampak tidak menyebut lomba lain (KMPM/HIMATIKA)', !lain, lain ? lain[0] : '');
    rec(f + ': tanpa permintaan ke luar dan tanpa error', keluar.length === 0 && errs.length === 0,
        (keluar.concat(errs)).join(' | ').slice(0, 120));
    await ctx.close();
  }

  // ================= Lembar Kerja Modul 1 tanpa penyebutan lomba lain =================
  for (const lomba of [true, false]) {
    const ctx = await b.newContext();
    await ctx.addInitScript(v => { window.JEJAK_KLASIK = true; window.JEJAK_LOMBA = v; }, lomba);
    const p = await ctx.newPage();
    await p.goto(BASE + 'jejak-aljabar.html'); await p.waitForTimeout(300);
    const lk = await p.evaluate(() => { buildReport('Uji', '7A'); return document.getElementById('report').innerText; });
    const kaki = await p.evaluate(() => [...document.querySelectorAll('footer.foot')]
        .filter(e => getComputedStyle(e).display !== 'none').map(e => e.innerText).join(' '));
    if (lomba) {
      rec('M1 mode lomba: Lembar Kerja tidak menyebut KMPM', !/KMPM/.test(lk) && /media pembelajaran aljabar SMP/.test(lk));
      rec('M1 mode lomba: kaki halaman tidak menyebut KMPM', !/KMPM/.test(kaki) && /Ghozian/.test(kaki));
    } else {
      rec('M1 MODE_LOMBA=false: teks arsip (KMPM 2026) kembali di Lembar Kerja & kaki halaman', /KMPM 2026/.test(lk) && /KMPM 2026/.test(kaki));
    }
    await ctx.close();
  }

  // ================= penjaga tautan (config.js) =================
  {
    const p = await b.newPage();
    await p.goto(BASE + 'index.html'); await p.waitForTimeout(200);
    const hasil = await p.evaluate(() => {
      const a = document.createElement('a'); a.href = 'https://contoh.example/'; a.target = '_blank'; a.textContent = 'x';
      document.body.appendChild(a);
      const ev = new MouseEvent('click', { bubbles: true, cancelable: true }); a.dispatchEvent(ev);
      return { dicegah: ev.defaultPrevented, buka: window.open('https://contoh.example/') };
    });
    rec('penjaga: klik tautan domain lain dicegah, window.open ke luar ditolak', hasil.dicegah && hasil.buka === null);
    await p.close();
  }

  // ================= menu utama: empat aspek + identitas =================
  {
    const ctx = await b.newContext(); const p = await ctx.newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(BASE + 'index.html'); await p.waitForTimeout(300);
    const judul = await p.$$eval('#aspek h2', h => h.map(e => e.textContent.trim()));
    rec('menu: empat aspek berjudul jelas', JSON.stringify(judul) ===
        JSON.stringify(['Topik', 'Tujuan Pembelajaran', 'Isi Media', 'Profil Pengembang']), judul.join(' | '));
    rec('menu: topik "Bentuk Aljabar dan Pemodelan"', (await p.textContent('#aspek')).includes('Bentuk Aljabar dan Pemodelan'));
    const tp = await p.$$eval('#aspek section:nth-child(2) li', l => l.map(e => e.textContent));
    rec('menu: empat tujuan pembelajaran a–d (Fase D, kelas 7)', tp.length === 4 &&
        tp[0].startsWith('menyatakan besaran') && tp[3].includes('menafsirkan hasilnya') &&
        (await p.textContent('#aspek section:nth-child(2)')).includes('Fase D'));
    rec('menu: isi media menyebut keempat modul', (await p.$$eval('#aspek section:nth-child(3) li', l => l.length)) === 4);
    // Foto pengembang: tertanam (data-URI), terlihat di Profil Pengembang dan Tentang, tanpa berkas luar
    const foto = await p.$$eval('.fotoDev', f => f.map(e => ({ bg: getComputedStyle(e).backgroundImage.slice(0, 32),
        w: e.getBoundingClientRect().width, lbl: e.getAttribute('aria-label') })));
    rec('menu: foto pengembang tampil di Profil Pengembang & Tentang (data-URI, berlabel)', foto.length === 2 &&
        foto.every(f => f.bg.startsWith('url("data:image/jpeg;base64') && f.w > 40 && /Ghozian/.test(f.lbl)), JSON.stringify(foto));
    rec('menu: profil pengembang dari halaman Tentang', (await p.textContent('#aspek section:nth-child(4)'))
        .includes('Muhammad Ghozian Kafi Ahsan'));
    rec('menu: chip "Computer Vision" menggantikan "Augmented Reality"', (await p.textContent('#tentang')).includes('Computer Vision'));
    await p.click('#btnNama');
    rec('identitas: kosong → diminta menulis dulu', (await p.textContent('#namaKet')).includes('Tulis nama atau kelompokmu dulu'));
    await p.fill('#inNama', '  Kelompok   3 <b>  '); await p.press('#inNama', 'Enter');
    rec('identitas: nama tersimpan di kunci sendiri', await p.evaluate(() =>
        JSON.parse(localStorage.getItem('jejak.nama.v1')).nama) === 'Kelompok 3 <b>');
    rec('identitas: sapaan tidak menyisipkan HTML dari nama', (await p.innerHTML('#namaKet')).includes('&lt;b&gt;'));
    await p.reload(); await p.waitForTimeout(200);
    rec('identitas: muat ulang → nama kembali', (await p.inputValue('#inNama')) === 'Kelompok 3 <b>');
    for (const bh of ['en', 'zh', 'ko']) {
      await p.click('#btnBahasa'); await p.click('[data-bahasa="' + bh + '"]'); await p.waitForTimeout(120);
    }
    rec('menu: aspek & identitas terjemahan lengkap', await p.evaluate(() => Object.keys(JEJAK_BHS.hilang).length) === 0,
        (await p.evaluate(() => Object.keys(JEJAK_BHS.hilang))).slice(0, 2).join(' | '));
    await p.click('#btnBahasa'); await p.click('[data-bahasa="id"]');
    rec('menu: tanpa error', errs.length === 0, errs.join('|'));
    await ctx.close();
  }
  {
    const ctx = await b.newContext();
    await ctx.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('diblokir', 'SecurityError'); } });
    });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(BASE + 'index.html'); await p.waitForTimeout(200);
    await p.fill('#inNama', 'Aisyah'); await p.click('#btnNama');
    rec('identitas: penyimpanan ditolak → tetap jalan, diberi tahu', errs.length === 0 &&
        (await p.textContent('#namaKet')).includes('Penyimpanan perangkat ditolak'), errs.join('|'));
    await ctx.close();
  }

  // ================= Modul 2: Salin kode membawa nama =================
  let kodeKartu = '';
  {
    const ctx = await b.newContext();
    await ctx.addInitScript(() => {
      window.JEJAK_KLASIK = true;
      try { localStorage.setItem('jejak.nama.v1', JSON.stringify({ v: 1, nama: 'Kelompok 3' })); } catch (e) {}
    });
    await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(BASE + 'ar-ukur.html'); await p.waitForTimeout(300);
    await p.click('#btnSim'); await p.waitForTimeout(150); await p.click('#btnDetect'); await p.waitForTimeout(150);
    await p.fill('#inTebak', '2p+2l'); await p.click('#btnTebak'); await p.click('#btnLock'); await p.waitForTimeout(150);
    await p.click('#btnKartu'); await p.waitForTimeout(500);
    const isi = await p.textContent('#kartuKodeBox');
    rec('Modul 2: kode kartu memuat nama/kelompok dari menu utama', /^Kelompok 3 · KL2-[0-9A-Z-]+$/.test(isi), isi);
    rec('Modul 2: tombol Bagikan (WhatsApp) tidak pernah tampil', await p.$eval('#btnKartuBagi', e => e.classList.contains('hide')));
    rec('Modul 2: paragraf WhatsApp tersembunyi, versi Salin kode tampil',
        !(await p.isVisible('#cKirim .tanpa-lomba')) && (await p.isVisible('#cKirim .hanya-lomba')));
    await p.click('#btnKartuSalin'); await p.waitForTimeout(200);
    rec('Modul 2: Salin kode memberi umpan balik', (await p.textContent('#fb-kirim')).includes('tersalin'));
    kodeKartu = isi;
    rec('Modul 2: tanpa error', errs.length === 0, errs.join('|'));
    await ctx.close();
  }

  // ================= Modul 1: Budi luring, Panel Guru membaca kode =================
  {
    const ctx = await b.newContext();
    await ctx.addInitScript(() => { window.JEJAK_KLASIK = true; });
    const p = await ctx.newPage(); const errs = [], keluar = [];
    p.on('pageerror', e => errs.push(e.message));
    p.on('request', r => { if (!/^(file|blob|data):/.test(r.url())) keluar.push(r.url()); });
    await p.goto(BASE + 'jejak-aljabar.html#panelGuru'); await p.waitForTimeout(400);
    rec('Modul 1: pengaturan kunci API Budi disembunyikan', !(await p.isVisible('details.aicfg')));
    await p.evaluate(() => { document.getElementById('apiKey').value = 'sk-palsu'; });
    rec('Modul 1: lencana mesin tetap MODE OFFLINE walau kunci diisi', await p.evaluate(() => {
      document.getElementById('aiBadge').dataset.aktif = '1'; renderAiBadge();
      return document.getElementById('aiBadge').textContent;
    }) === 'MODE OFFLINE');
    rec('Modul 1: llmReply tidak menghubungi domain lain', await p.evaluate(async () => (await llmReply('tes')) === null) &&
        keluar.length === 0);
    await p.fill('#kartuKodeIn', 'pesan dari ' + kodeKartu + ' terima kasih\nKL2-XXXXX-RUSAK');
    await p.click('#btnKartuKode'); await p.waitForTimeout(150);
    rec('Panel Guru: kode KL2 dibaca dari teks berantakan', (await p.$$('.kkartu')).length === 1 &&
        (await p.$$('.kkartu .kkode')).length === 1, await p.textContent('#fb-lapangan'));
    await p.fill('#kartuKodeIn', kodeKartu); await p.click('#btnKartuKode'); await p.waitForTimeout(100);
    rec('Panel Guru: kode yang sama tidak menggandakan kartu', (await p.$$('.kkartu')).length === 1);
    await p.fill('#kartuKodeIn', 'halo semua'); await p.click('#btnKartuKode');
    rec('Panel Guru: teks tanpa kode → petunjuk', (await p.textContent('#fb-lapangan')).includes('Tidak ada kode kartu'));
    rec('Modul 1: tanpa error, tanpa permintaan ke luar', errs.length === 0 && keluar.length === 0, errs.concat(keluar).join('|'));
    await ctx.close();
  }


  // ================= Fase 5: mode cadangan di setiap langkah pindai (360 px) =================
  // PNG polos tanpa bangun — dipinjam dari test-revisi.js agar tidak ada dua salinan
  const PNG_POLOS = Buffer.from(fs.readFileSync(__dirname + '/test-revisi.js', 'utf8')
    .match(/PNG_POLOS = Buffer\.from\(\s*'([^']+)'/)[1], 'base64');
  for (let k = 0; k < 8; k++) {
    const ctx = await b.newContext({ viewport: { width: 360, height: 760 } });
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(BASE + 'ar-ekspresi.html'); await p.waitForTimeout(300);
    await p.evaluate(k => { MI.i = k; terapkanMisi(); Sesi.mulai(sesiMisi(k), { baru: true }); Sesi.kini().ke('pindai'); }, k);
    await p.waitForTimeout(250);
    const v = async s => (await p.$(s)) ? await p.isVisible(s) : false;
    const teman = k >= 6;
    const ok = teman
      ? (await v('[data-adj="sq:1"]')) && (await v('#btnPenengah')) && !(await v('#btnSim'))
      : (await v('#btnSim')) && (await v('#btnFile')) && (await v('[data-adj="sq:1"]'));
    rec('M4 misi ' + (k + 1) + ' (sesi, 360 px): langkah pindai memuat ' +
        (teman ? 'hitung manual + Minta penengah (Periksa teman)' : 'simulasi + unggah foto + hitung manual'), ok);
    if (!teman) {
      await p.setInputFiles('#file', { name: 'polos.png', mimeType: 'image/png', buffer: PNG_POLOS }); await p.waitForTimeout(300);
      await p.click('#btnSim'); await p.waitForTimeout(200);
    }
    const lebar = await p.evaluate(() => document.documentElement.scrollWidth);
    rec('M4 misi ' + (k + 1) + ': unggah/simulasi tanpa error, tanpa geser samping', errs.length === 0 && lebar <= 362,
        errs.join('|').slice(0, 80) + ' lebar=' + lebar);
    await ctx.close();
  }
  for (const w of [360, 1366]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 800 } });
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(BASE + 'ar-ukur.html'); await p.waitForTimeout(300);
    await p.click('#btnSesi'); await p.waitForTimeout(250);
    await p.evaluate(() => Sesi.kini().ke('pindai')); await p.waitForTimeout(250);
    rec('M2 sesi (' + w + ' px): langkah pindai memuat simulasi + unggah foto', (await p.isVisible('#btnSim')) && (await p.isVisible('#btnFile')));
    await p.setInputFiles('#file', { name: 'polos.png', mimeType: 'image/png', buffer: PNG_POLOS }); await p.waitForTimeout(300);
    await p.click('#btnDetect'); await p.waitForTimeout(200);
    rec('M2 sesi (' + w + ' px): foto tanpa bangun → kerangka bantu manual', (await p.getAttribute('#fb-det', 'class')).includes('hint') &&
        await p.evaluate(() => !!window.__ar.ST.quad));
    await p.click('#btnSim'); await p.waitForTimeout(150); await p.click('#btnDetect'); await p.waitForTimeout(150);
    rec('M2 sesi (' + w + ' px): simulasi + deteksi berjalan, tanpa error', errs.length === 0 && await p.evaluate(() => !!window.__ar.ST.quad),
        errs.join('|').slice(0, 80));
    await ctx.close();
  }

  // ================= Fase 5: petunjuk tidak pernah memuat jawaban benar =================
  {
    const p = await b.newPage(); await p.goto(BASE + 'ar-ekspresi.html'); await p.waitForTimeout(300);
    const bocor = await p.evaluate(() => {
      const polos = t => String(t).replace(/<[^>]+>/g, '').replace(/\s+/g, '');
      const out = [];
      for (let i = 0; i < 8; i++) sesiMisi(i).langkah.forEach(L => {
        if (L.jenis !== 'pilih' || !L.opsi) return;
        const opsi = typeof L.opsi === 'function' ? L.opsi() : L.opsi;
        const benar = opsi.filter(o => o.benar).map(o => polos(o.t));
        const teks = (L.petunjuk || []).concat(opsi.filter(o => !o.benar).map(o => o.kata || '')).map(polos);
        benar.forEach(bn => teks.forEach(t => { if (bn.length > 1 && t.includes(bn)) out.push((i + 1) + ':' + L.id + ':' + bn); }));
      });
      return out;
    });
    rec('M4 sesi: petunjuk & tanggapan pilihan keliru tidak memuat jawaban benar (8 misi)', bocor.length === 0, bocor.join(' '));
    const kata = await p.evaluate(() => Object.values(Sesi.KATA).flat().filter(t => /=|\d+\s*[a-z]\b/i.test(t)));
    rec('bank kalimat Satu tidak memuat ekspresi/jawaban', kata.length === 0, kata.join(' | '));
    await p.close();
  }

  // ================= luring: service worker =================
  const PORT = 8000 + Math.floor(Math.random() * 900);
  const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: __dirname, stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 900));
  try {
    const URL0 = 'http://127.0.0.1:' + PORT + '/';
    const ctx = await b.newContext();
    await ctx.addInitScript(() => { window.JEJAK_KLASIK = true; });
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(URL0 + 'index.html');
    const aktif = await p.evaluate(async () => {
      const reg = await Promise.race([navigator.serviceWorker.ready, new Promise(r => setTimeout(() => r(null), 8000))]);
      return !!(reg && reg.active);
    });
    rec('luring: service worker terpasang setelah kunjungan pertama', aktif);
    const isiCache = await p.evaluate(async () => {
      const k = await caches.keys(); const c = await caches.open(k[0]);
      return (await c.keys()).map(r => new URL(r.url).pathname);
    });
    rec('luring: semua halaman media tersimpan di cache', ['/index.html', '/jejak-aljabar.html', '/ar-ukur.html', '/latihan.html',
      '/ar-ekspresi.html', '/config.js'].every(x => isiCache.includes(x)), isiCache.join(' '));
    await ctx.setOffline(true);
    for (const f of ['index.html', 'jejak-aljabar.html', 'ar-ukur.html?klasik=1', 'latihan.html', 'ar-ekspresi.html']) {
      const e0 = errs.length;
      let ok = true;
      try { await p.goto(URL0 + f); await p.waitForTimeout(400); } catch (e) { ok = false; }
      const t = ok ? await p.title() : '';
      rec('luring: ' + f + ' terbuka tanpa jaringan', ok && /jejak/i.test(t) && errs.length === e0,
          t + ' ' + errs.slice(e0).join('|').slice(0, 80));
    }
    await p.goto(URL0 + 'ar-ukur.html?klasik=1'); await p.waitForTimeout(300);
    await p.click('#btnSim'); await p.waitForTimeout(150); await p.click('#btnDetect'); await p.waitForTimeout(150);
    const st2 = await p.evaluate(() => ({ q: !!window.__ar.ST.quad, r: window.__ar.ST.ratio, k: Object.keys(window.__ar.ST).join(',') }));
    rec('luring: mode cadangan simulasi Modul 2 berjalan (papan terdeteksi)', st2.q, JSON.stringify(st2).slice(0, 200));
    await p.goto(URL0 + 'ar-ekspresi.html'); await p.waitForTimeout(300);
    await p.click('#btnSim'); await p.waitForTimeout(200);
    rec('luring: mode cadangan simulasi Modul 4 berjalan', await p.evaluate(() =>
        (window.__ae.ST.items || window.__ae.ST.kartu || []).length > 0 || window.__ae.ST.sq + window.__ae.ST.ci >= 0));
    await ctx.close();
  } finally { srv.kill(); }

  await b.close();
  R.forEach(r => console.log(r));
  const gagal = R.filter(r => r.startsWith('**FAIL**')).length;
  console.log('\nGAGAL: ' + gagal + ' / ' + R.length);
})();
