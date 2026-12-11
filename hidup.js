/* =====================================================================
   HIDUP — suara dan gerak bersama untuk semua halaman media
   Sumber resmi ada di hidup.js. Setiap halaman memuat SALINAN-nya di
   antara penanda HIDUP-JS; salin ulang dengan `node salin-sesi.js`
   setiap kali berkas ini diubah. test-sesi.js memastikan salinannya sama.

   · Suara disintesis langsung dengan Web Audio (osilator + derau),
     jadi tidak ada berkas audio, tidak ada CDN, tetap jalan dari file://
     dan luring. AudioContext baru dibuat setelah sentuhan/klik pertama
     (aturan peramban) — halaman yang baru dibuka tidak pernah berbunyi.
   · Nada "keliru" sengaja lembut (dua nada turun, bukan dengung):
     kekeliruan adalah bahan belajar, bukan hukuman. Nada terbesar milik
     "pulih" — memperbaiki dibayar lebih mahal daripada benar sejak awal.
   · Gerak (konfeti, goyang, lompat, gelembung) dimatikan bila perangkat
     meminta prefers-reduced-motion. Suara tetap bisa dimatikan siswa/guru
     lewat tombol 🔊/🔉/🔇 (nyala → pelan → mati; bawaan pelan) di samping
     tombol Tema; pilihannya disimpan di
     jejak.suara.v1 (dibungkus try/catch — penyimpanan boleh ditolak).
   · Tidak ada hadiah untuk beruntun benar (streak). Lapisan permainan
     tidak boleh membayar ketepatan lebih dari pemulihan.

   Pemakaian dari skrip lain (selalu dijaga: window.Hidup bisa absen):
     Hidup.bunyi("benar" | "pulih" | "salah" | "petunjuk" | "naik" |
                 "lencana" | "selesai" | "geser" | "ketuk" | "pilih" |
                 "kunci" | "buka")
     Hidup.rayakan(elemenAsal | null, "kecil" | "besar")
     Hidup.goyang(el) · Hidup.lompat(el) · Hidup.tombolSuara()
   Umpan balik lama (.fb.show ok/bad/hint) dan toast XP/lencana di setiap
   modul ditangkap otomatis, tanpa menyentuh logika modul.
   ===================================================================== */
(function(){
  "use strict";
  if(window.Hidup) return;

  var KUNCI = "jejak.suara.v1";
  /* Tiga tingkat: "1" nyala · "p" pelan (bawaan — 30 HP berbunyi bersamaan
     di satu kelas) · "0" mati. Tombol 🔊 berputar nyala → pelan → mati. */
  var TINGKAT = { "1":0.42, "p":0.16, "0":0 };
  function bacaSuara(){
    try{ var v = localStorage.getItem(KUNCI); return TINGKAT[v] !== undefined ? v : "p"; }catch(e){ return "p"; }
  }
  function tulisSuara(v){ try{ localStorage.setItem(KUNCI, v); }catch(e){} }
  var tingkat = bacaSuara(), nyala = tingkat !== "0";

  function hemat(){
    try{ return !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); }
    catch(e){ return false; }
  }

  /* ---------- gaya (disuntikkan sekali) ---------- */
  var CSS =
    "@keyframes hidup-pecah{0%{transform:translate(0,0) rotate(0) scale(1);opacity:1}" +
      "100%{transform:translate(var(--x),var(--y)) rotate(var(--r)) scale(.6);opacity:0}}" +
    "@keyframes hidup-goyang{0%,100%{transform:translateX(0)}20%{transform:translateX(-7px)}" +
      "40%{transform:translateX(6px)}60%{transform:translateX(-4px)}80%{transform:translateX(3px)}}" +
    "@keyframes hidup-lompat{0%,100%{transform:translateY(0) scale(1)}30%{transform:translateY(-16px) scale(1.06,.96)}" +
      "55%{transform:translateY(0) scale(.96,1.05)}75%{transform:translateY(-5px)}}" +
    "@keyframes hidup-letup{0%{transform:scale(.94);opacity:.4}60%{transform:scale(1.02);opacity:1}100%{transform:scale(1)}}" +
    "@keyframes hidup-gelembung{0%{transform:translate(0,0) scale(.6);opacity:0}10%{opacity:.55}" +
      "50%{transform:translate(var(--g),-55vh) scale(1)}90%{opacity:.45}100%{transform:translate(0,-112vh) scale(1.1);opacity:0}}" +
    "@keyframes hidup-renang{0%{transform:translateX(-140px) scaleX(1)}49%{transform:translateX(calc(100vw + 40px)) scaleX(1)}" +
      "50%{transform:translateX(calc(100vw + 40px)) scaleX(-1)}99%{transform:translateX(-140px) scaleX(-1)}100%{transform:translateX(-140px) scaleX(1)}}" +
    "@keyframes hidup-ombak{0%,100%{margin-top:0}50%{margin-top:-14px}}" +
    ".hidup-konfeti{position:fixed;inset:0;pointer-events:none;z-index:2000;overflow:hidden}" +
    ".hidup-konfeti i{position:absolute;display:block;width:9px;height:13px;border-radius:2px;" +
      "animation:hidup-pecah var(--t,900ms) cubic-bezier(.15,.7,.35,1) forwards}" +
    ".hidup-konfeti i.b{border-radius:50%;width:10px;height:10px}" +
    ".hidup-goyang{animation:hidup-goyang .42s ease both}" +
    ".hidup-lompat{animation:hidup-lompat .6s ease both}" +
    ".hidup-letup{animation:hidup-letup .32s ease both}" +
    ".hidup-suara{min-width:40px;justify-content:center}" +
    ".hidup-suara[aria-pressed=false]{opacity:.75}" +
    ".hidup-latar{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden}" +
    ".hidup-latar .gl{position:absolute;bottom:-40px;border-radius:50%;border:2px solid var(--teal-line,#9fd3cc);" +
      "background:radial-gradient(circle at 32% 30%,rgba(255,255,255,.75),transparent 45%);opacity:0;" +
      "animation:hidup-gelembung var(--t,14s) linear var(--d,0s) infinite}" +
    ".hidup-latar .ikan{position:absolute;left:0;width:96px;opacity:.5;animation:hidup-renang var(--t,46s) linear var(--d,0s) infinite}" +
    ".hidup-latar .ikan svg{display:block;width:100%;height:auto;animation:hidup-ombak 3.4s ease-in-out infinite}" +
    "@media (prefers-reduced-motion:reduce){.hidup-goyang,.hidup-lompat,.hidup-letup{animation:none}" +
      ".hidup-latar{display:none}}" +
    "@media print{.hidup-konfeti,.hidup-latar,.hidup-suara{display:none!important}}";
  function pasangGaya(){
    if(document.getElementById("hidupGaya")) return;
    var s = document.createElement("style");
    s.id = "hidupGaya";
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }
  pasangGaya();

  /* ---------- mesin suara ---------- */
  var ctx = null, induk = null, derau = null;
  function siapkan(){
    if(ctx){ if(ctx.state === "suspended") try{ ctx.resume(); }catch(e){} return ctx; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if(!AC) return null;
    try{
      ctx = new AC();
      /* penyaring lolos-rendah: nada terdengar hangat, tidak menusuk
         dari pengeras suara HP yang kecil */
      var tekan = ctx.createDynamicsCompressor(), redam = ctx.createBiquadFilter();
      redam.type = "lowpass"; redam.frequency.value = 3200; redam.Q.value = 0.5;
      induk = ctx.createGain();
      induk.gain.value = TINGKAT[tingkat] || 0.0001;
      induk.connect(redam); redam.connect(tekan); tekan.connect(ctx.destination);
      var n = Math.floor(ctx.sampleRate * 0.5);
      derau = ctx.createBuffer(1, n, ctx.sampleRate);
      var d = derau.getChannelData(0);
      for(var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    }catch(e){ ctx = null; }
    return ctx;
  }
  /* AudioContext hanya dibuat di dalam gerakan pengguna. */
  var gerakTerakhir = 0;
  function tandaGerak(){ gerakTerakhir = Date.now(); if(nyala) siapkan(); }
  document.addEventListener("pointerdown", tandaGerak, true);
  document.addEventListener("keydown", tandaGerak, true);

  /* satu nada: frekuensi (Hz), mulai & lama (detik dari sekarang) */
  function nada(f, t0, lama, o){
    o = o || {};
    var c = ctx, t = c.currentTime + t0;
    var osc = c.createOscillator(), g = c.createGain();
    osc.type = o.tipe || "triangle";
    osc.frequency.setValueAtTime(f, t);
    if(o.ke) osc.frequency.exponentialRampToValueAtTime(o.ke, t + lama);
    var v = o.vol || 0.22;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + (o.serang || 0.012));
    g.gain.exponentialRampToValueAtTime(0.0001, t + lama);
    osc.connect(g); g.connect(induk);
    osc.start(t); osc.stop(t + lama + 0.05);
  }
  /* desir: derau tersaring yang bergeser (untuk pindah langkah) */
  function desir(t0, lama, dari, ke, vol){
    var c = ctx, t = c.currentTime + t0;
    var s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
    s.buffer = derau;
    fl.type = "bandpass"; fl.Q.value = 1.4;
    fl.frequency.setValueAtTime(dari, t);
    fl.frequency.exponentialRampToValueAtTime(ke, t + lama);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.12, t + lama * 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, t + lama);
    s.connect(fl); fl.connect(g); g.connect(induk);
    s.start(t); s.stop(t + lama + 0.05);
  }

  var RESEP = {
    ketuk:   function(){ nada(520, 0, 0.05, { tipe:"sine", vol:0.06, ke:420 }); },
    pilih:   function(){ nada(660, 0, 0.08, { tipe:"sine", vol:0.11, ke:880 }); },
    geser:   function(){ desir(0, 0.22, 500, 2400, 0.09); },
    benar:   function(){
      nada(523.25, 0,    0.14, { vol:0.2 });
      nada(659.25, 0.08, 0.14, { vol:0.2 });
      nada(783.99, 0.16, 0.32, { vol:0.22 });
    },
    pulih:   function(){
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach(function(f, i){ nada(f, i * 0.07, 0.22 + i * 0.04, { vol:0.18 }); });
      nada(2093, 0.38, 0.4, { tipe:"sine", vol:0.04 });
    },
    salah:   function(){
      nada(349.2, 0,    0.15, { tipe:"sine", vol:0.13 });
      nada(293.7, 0.12, 0.24, { tipe:"sine", vol:0.11 });
    },
    petunjuk:function(){
      nada(987.8, 0, 0.5, { tipe:"sine", vol:0.12 });
      nada(1318.5, 0.09, 0.55, { tipe:"sine", vol:0.07 });
    },
    naik:    function(){
      nada(880, 0, 0.12, { tipe:"sine", vol:0.13 });
      nada(1318.5, 0.09, 0.3, { tipe:"sine", vol:0.13 });
    },
    lencana: function(){
      [659.25, 783.99, 987.77, 1318.5].forEach(function(f, i){ nada(f, i * 0.09, 0.3, { vol:0.17 }); });
      nada(1975.5, 0.4, 0.45, { tipe:"sine", vol:0.04 });
    },
    selesai: function(){
      var m = [[523.25,0,0.12],[523.25,0.13,0.12],[523.25,0.26,0.12],[659.25,0.39,0.3],[587.33,0.62,0.12],[659.25,0.76,0.12],[783.99,0.9,0.55]];
      m.forEach(function(x){ nada(x[0], x[1], x[2], { vol:0.19 }); });
      nada(261.63, 0.9, 0.6, { tipe:"sine", vol:0.12 });
      nada(392, 0.9, 0.6, { tipe:"sine", vol:0.08 });
    },
    kunci:   function(){ nada(220, 0, 0.16, { tipe:"sine", vol:0.12 }); nada(165, 0.1, 0.3, { tipe:"sine", vol:0.12 }); },
    buka:    function(){ nada(523.25, 0, 0.12, { vol:0.15 }); nada(783.99, 0.1, 0.3, { vol:0.16, ke:1046.5 }); }
  };
  /* Bunyi hasil (benar/salah/…) yang datang hampir bersamaan dari dua jalur
     — sesi terpandu DAN kotak umpan balik lama yang dipinjamnya — cukup
     dibunyikan sekali; yang lebih penting menang. */
  var PENTING = { petunjuk:1, salah:2, benar:2, naik:2, lencana:3, pulih:4, selesai:5 };
  var hasilTerakhir = { t:0, p:0 };
  function bunyi(nama){
    if(!nyala || !ctx || !RESEP[nama]) return;
    if(ctx.state === "suspended") try{ ctx.resume(); }catch(e){}
    var p = PENTING[nama];
    if(p){
      var kini = Date.now();
      if(kini - hasilTerakhir.t < 400 && p <= hasilTerakhir.p) return;
      hasilTerakhir = { t:kini, p:p };
    }
    try{ RESEP[nama](); }catch(e){}
  }

  /* ---------- gerak ---------- */
  var WARNA = ["#ffd24a", "#2ab3a6", "#f08a6a", "#7c6cf0", "#4fb3ff", "#e48a1f", "#5cc46b"];
  function rayakan(asal, kuat){
    if(hemat() || !document.body) return;
    var besar = kuat === "besar";
    var x = innerWidth / 2, y = besar ? innerHeight * 0.32 : innerHeight / 2;
    if(asal && asal.getBoundingClientRect){
      var b = asal.getBoundingClientRect();
      if(b.width || b.height){ x = b.left + b.width / 2; y = b.top + b.height / 2; }
    }
    var lapis = document.createElement("div");
    lapis.className = "hidup-konfeti";
    lapis.setAttribute("aria-hidden", "true");
    var n = besar ? 70 : 22, html = "";
    for(var i = 0; i < n; i++){
      var sudut = Math.random() * Math.PI * 2;
      var jauh = (besar ? 160 : 70) + Math.random() * (besar ? 260 : 110);
      var dx = Math.cos(sudut) * jauh, dy = Math.sin(sudut) * jauh * 0.8 + (besar ? 140 : 50);
      html += '<i class="' + (i % 3 ? "" : "b") + '" style="left:' + x.toFixed(0) + "px;top:" + y.toFixed(0) +
        "px;background:" + WARNA[i % WARNA.length] + ";--x:" + dx.toFixed(0) + "px;--y:" + dy.toFixed(0) +
        "px;--r:" + Math.round(Math.random() * 720 - 360) + "deg;--t:" + Math.round((besar ? 1100 : 750) + Math.random() * 500) + 'ms"></i>';
    }
    lapis.innerHTML = html;
    document.body.appendChild(lapis);
    setTimeout(function(){ if(lapis.parentNode) lapis.parentNode.removeChild(lapis); }, besar ? 1800 : 1350);
  }
  function animasi(el, kelas){
    if(!el || !el.classList || hemat()) return;
    el.classList.remove(kelas);
    void el.offsetWidth;
    el.classList.add(kelas);
    setTimeout(function(){ el.classList.remove(kelas); }, 700);
  }
  function goyang(el){ animasi(el, "hidup-goyang"); }
  function lompat(el){ animasi(el, "hidup-lompat"); }
  function letup(el){ animasi(el, "hidup-letup"); }

  /* ---------- tombol suara ---------- */
  var LABEL = {
    id:["Suara: nyala", "Suara: pelan", "Suara: mati"], en:["Sound: on", "Sound: quiet", "Sound: off"],
    zh:["声音：开", "声音：小", "声音：关"], ko:["소리: 켜짐", "소리: 작게", "소리: 꺼짐"]
  };
  function bahasa(){
    try{ var b = window.JEJAK_BHS && JEJAK_BHS.kini ? JEJAK_BHS.kini() : "id"; return LABEL[b] ? b : "id"; }
    catch(e){ return "id"; }
  }
  var tombolSemua = [];
  function gambarTombol(b){
    var k = tingkat === "1" ? 0 : tingkat === "p" ? 1 : 2;
    b.textContent = ["🔊", "🔉", "🔇"][k];
    b.setAttribute("aria-pressed", nyala ? "true" : "false");
    b.setAttribute("aria-label", LABEL[bahasa()][k]);
  }
  function aturSuara(v){
    if(v === true) v = "1"; else if(v === false) v = "0";
    if(TINGKAT[v] === undefined) v = "p";
    tingkat = v; nyala = v !== "0"; tulisSuara(v);
    if(nyala && siapkan()){
      try{ induk.gain.setTargetAtTime(TINGKAT[v], ctx.currentTime, 0.02); }catch(e){}
      bunyi("pilih");
    }
    tombolSemua.forEach(gambarTombol);
  }
  function tombolSuara(kelas){
    var b = document.createElement("button");
    b.type = "button";
    b.className = (kelas || "temaBtn") + " hidup-suara";
    b.addEventListener("click", function(e){ e.stopPropagation(); aturSuara({ "1":"p", "p":"0", "0":"1" }[tingkat]); });
    tombolSemua.push(b);
    gambarTombol(b);
    return b;
  }
  /* Di halaman biasa tombolnya duduk tepat di samping tombol Tema. */
  function pasangTombol(){
    var w = document.getElementById("temaWrap");
    if(!w || !w.parentNode || document.getElementById("btnSuara")) return;
    var b = tombolSuara("temaBtn");
    b.id = "btnSuara";
    var bungkus = document.createElement("span");
    bungkus.className = "temaWrap";
    bungkus.appendChild(b);
    w.parentNode.insertBefore(bungkus, w.nextSibling);
  }
  document.addEventListener("jejak:bahasa", function(){ tombolSemua.forEach(gambarTombol); });

  /* ---------- latar akuarium (menu utama) ---------- */
  var IKAN = '<svg viewBox="0 0 120 70" aria-hidden="true"><path d="M20 35 q22 -26 58 -18 q22 6 30 18 q-8 12 -30 18 q-36 8 -58 -18 z" fill="#f3a23c" stroke="#7a4a12" stroke-width="3"/>' +
    '<path d="M22 35 l-18 -16 q4 16 0 32 z" fill="#e48a1f" stroke="#7a4a12" stroke-width="3" stroke-linejoin="round"/>' +
    '<circle cx="88" cy="30" r="5" fill="#3b2208"/><text x="56" y="44" font-size="22" font-weight="700" text-anchor="middle" fill="#7a4a12">1</text></svg>';
  function latar(){
    if(hemat() || document.querySelector(".hidup-latar")) return;
    var l = document.createElement("div");
    l.className = "hidup-latar";
    l.setAttribute("aria-hidden", "true");
    var h = "";
    for(var i = 0; i < 14; i++){
      var s = 10 + Math.round(Math.random() * 26);
      h += '<span class="gl" style="left:' + Math.round(Math.random() * 100) + "%;width:" + s + "px;height:" + s +
        "px;--t:" + (12 + Math.round(Math.random() * 12)) + "s;--d:-" + Math.round(Math.random() * 20) + "s;--g:" +
        Math.round(Math.random() * 60 - 30) + 'px"></span>';
    }
    h += '<span class="ikan" style="top:58%;--t:48s;--d:-6s">' + IKAN + "</span>";
    h += '<span class="ikan" style="top:84%;width:70px;--t:64s;--d:-38s">' + IKAN + "</span>";
    l.innerHTML = h;
    document.body.insertBefore(l, document.body.firstChild);
  }

  /* ---------- penangkap otomatis ----------
     Kotak umpan balik lama: className = "fb show ok|bad|hint|…".
     Hanya bereaksi bila siswa baru saja menyentuh layar (≤ 2,5 detik):
     pemulihan isi saat muat ulang atau ganti bahasa tidak berbunyi. */
  var fbTerakhir = typeof WeakMap === "function" ? new WeakMap() : null;
  function baruDisentuh(){ return Date.now() - gerakTerakhir < 2500; }
  function umpanBalik(el){
    var c = " " + el.className + " ";
    if(c.indexOf(" fb ") < 0 || c.indexOf(" show ") < 0) return;
    var jenis = c.indexOf(" ok ") >= 0 ? "ok" : c.indexOf(" bad ") >= 0 ? "bad" : c.indexOf(" hint ") >= 0 ? "hint" : "";
    if(!jenis) return;
    if(fbTerakhir){
      var t = fbTerakhir.get(el) || 0;
      if(Date.now() - t < 300) return;
      fbTerakhir.set(el, Date.now());
    }
    var dalamSesi = !!(el.closest && el.closest(".sesi"));
    if(jenis === "ok"){
      bunyi("benar");
      if(!dalamSesi){ letup(el); rayakan(el, "kecil"); }
    }else if(jenis === "bad"){
      bunyi("salah");
      if(!dalamSesi) goyang(el);
    }else{
      bunyi("petunjuk");
      if(!dalamSesi) letup(el);
    }
  }
  function toastBaru(el){
    if(!el.classList || !el.classList.contains("toast")) return;
    if(el.classList.contains("xp") || el.classList.contains("info")){ bunyi("naik"); return; }
    bunyi("lencana");
    rayakan(el, "kecil");
  }
  function amati(){
    if(typeof MutationObserver !== "function" || !document.body) return;
    new MutationObserver(function(daftar){
      if(!baruDisentuh()) return;
      daftar.forEach(function(m){
        if(m.type === "attributes"){ umpanBalik(m.target); return; }
        for(var i = 0; i < m.addedNodes.length; i++){
          var n = m.addedNodes[i];
          if(n.nodeType === 1 && n.parentNode && n.parentNode.classList && n.parentNode.classList.contains("toastwrap")) toastBaru(n);
        }
      });
    }).observe(document.body, { subtree:true, childList:true, attributes:true, attributeFilter:["class"] });
  }
  /* Ketukan halus untuk setiap tombol — terasa seperti benar-benar menekan. */
  document.addEventListener("click", function(e){
    /* Hanya benda "permainan" (keping, pilihan, kartu modul, level) — bukan
       setiap tombol: sekelas yang mengetuk bersamaan cepat jadi bising. */
    var t = e.target && e.target.closest ? e.target.closest(".sesi-pilihan, .sesi-keping, a.mod, .lvlnode, .node") : null;
    if(!t || t.classList.contains("hidup-suara")) return;
    if(t.classList.contains("sesi-utama")) return;           // sesi memberi bunyinya sendiri
    if(t.classList.contains("sesi-pilihan")){ bunyi("pilih"); return; }
    bunyi("ketuk");
  }, true);

  function siap(){
    pasangTombol();
    amati();
    if(document.body && document.body.getAttribute("data-hidup") === "akuarium") latar();
  }
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", siap);
  else siap();

  window.Hidup = {
    bunyi:bunyi, rayakan:rayakan, goyang:goyang, lompat:lompat, letup:letup,
    tombolSuara:tombolSuara, aturSuara:aturSuara,
    nyala:function(){ return nyala; }, tingkat:function(){ return tingkat; }, hemat:hemat
  };
})();
