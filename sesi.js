/* =====================================================================
   SESI TERPANDU — kerangka bersama Modul 1, 2, dan 4
   Sumber resmi ada di sesi.js. Berkas modul memuat SALINAN-nya di antara
   penanda SESI-JS; salin ulang dengan `node salin-sesi.js` setiap kali
   berkas ini diubah. test-sesi.js memastikan salinannya sama persis.

   Satu langkah per layar. Di kiri (HP: di atas) ada Satu, ikan kecil
   pemandu yang memberi semangat dan petunjuk — TIDAK PERNAH jawaban.
   Di kanan langkahnya, di bawah tombol Periksa → Lanjut.

   Logika lama TIDAK ditulis ulang. Langkah meminjam elemen yang sudah ada
   (input, tombol, kanvas, kotak umpan balik) lewat `pinjam:[id, …]`:
   elemen dipindah ke layar langkah, lalu dikembalikan ke tempat asalnya
   saat langkah ditinggalkan. Penangan, ID, dan pemeriksa lama tetap
   bekerja seperti di Tampilan klasik.

   Struktur sesi adalah DATA (array langkah per modul). Setiap langkah:
     { id, jenis, judul, teks, gambar,
       pinjam:[id…], masuk(p), tinggal(p),
       periksa(p) → { status:"benar"|"salah"|"belum", pesan, petunjuk },
       petunjuk:[petunjuk 1, petunjuk 2], xp, batas,
       perbaikiKe:"id" atau fungsi(p) → "id",
       lewatiBila(p) → true bila langkah tidak berlaku (dilompati),
       lewati:"label tombol lewati" }
   def.pinjamAtas:[id…] meminjam alat ke bilah atas sepanjang sesi.
   Jenis: info · pilih · susun · ketik · pindai · ukur · refleksi.

   Penyimpanan: satu kunci per modul, dibungkus try/catch. Bila
   localStorage ditolak, sesi tetap berjalan — hanya tidak diingat.
   ===================================================================== */
(function(){
  "use strict";

  var KUNCI_KLASIK = "jejak.klasik.v1";

  /* ---------- penyimpanan aman ---------- */
  function bacaJSON(k){
    try{ var v = localStorage.getItem(k); return v ? JSON.parse(v) : null; }
    catch(e){ return null; }
  }
  function tulisJSON(k, d){ try{ localStorage.setItem(k, JSON.stringify(d)); }catch(e){} }
  function hapusKunci(k){ try{ localStorage.removeItem(k); }catch(e){} }

  /* ---------- Tampilan klasik ----------
     Satu kunci untuk semua modul. Tautan ?klasik=1 / ?klasik=0 ikut
     menyimpan pilihannya. window.JEJAK_KLASIK (true/false) dipakai berkas
     pengujian agar tetap berlaku walau penyimpanan ditolak. */
  function klasik(){
    if(window.JEJAK_KLASIK === true || window.JEJAK_KLASIK === false) return window.JEJAK_KLASIK;
    var v = null;
    try{ v = localStorage.getItem(KUNCI_KLASIK); }catch(e){}
    var m = /[?&]klasik=([01])\b/.exec(location.search || "");
    if(m){ v = m[1]; try{ localStorage.setItem(KUNCI_KLASIK, v); }catch(e){} }
    return v === "1";
  }
  function aturKlasik(nyala){
    if(window.JEJAK_KLASIK === true || window.JEJAK_KLASIK === false) window.JEJAK_KLASIK = !!nyala;
    try{ localStorage.setItem(KUNCI_KLASIK, nyala ? "1" : "0"); }catch(e){}
  }
  /* Sesi terpandu hanya berbahasa Indonesia (keputusan penulis): di bahasa
     lain modul memakai Tampilan klasik yang sudah diterjemahkan. */
  function bahasaId(){
    return !(window.JEJAK_BHS && JEJAK_BHS.kini && JEJAK_BHS.kini() !== "id");
  }
  function aktif(){ return !klasik() && bahasaId(); }

  /* ---------- Satu, ikan pemandu (SVG orisinal) ----------
     Empat ekspresi: netral, semangat, berpikir, bangga. Angka "1" di
     sisiknya — Satu adalah ikan satuan yang ikut belajar. */
  var NAMA_EKSP = { netral:"tenang", semangat:"bersemangat", berpikir:"sedang berpikir", bangga:"bangga" };
  function satuSVG(eksp){
    if(!NAMA_EKSP[eksp]) eksp = "netral";
    var mata, mulut, sirip, hiasan = "";
    if(eksp === "bangga"){
      mata = '<path d="M73 43 q7 -8 14 0" fill="none" stroke="#3b2208" stroke-width="3.2" stroke-linecap="round"/>' +
             '<ellipse cx="78" cy="56" rx="6" ry="3.4" fill="#f08a6a" opacity=".75"/>';
      mulut = '<path d="M92 54 q7 9 14 -1" fill="#7a2e12" stroke="#3b2208" stroke-width="2.4" stroke-linejoin="round"/>';
      sirip = '<path d="M50 24 q12 -18 26 -4 q-12 2 -22 10 z" fill="#e48a1f" stroke="#7a4a12" stroke-width="2"/>';
      hiasan = '<path d="M101 9 l3 7 7 1 -5 5 1 7 -6 -4 -6 4 1 -7 -5 -5 7 -1 z" fill="#ffd24a" stroke="#7a4a12" stroke-width="1.4"/>';
    }else if(eksp === "semangat"){
      mata = '<circle cx="80" cy="42" r="9.5" fill="#fff" stroke="#3b2208" stroke-width="2"/>' +
             '<circle cx="82" cy="42" r="5" fill="#1d1307"/><circle cx="84" cy="39.5" r="1.8" fill="#fff"/>';
      mulut = '<path d="M93 53 q6 8 13 0 z" fill="#7a2e12" stroke="#3b2208" stroke-width="2.2" stroke-linejoin="round"/>';
      sirip = '<path d="M48 25 q10 -20 28 -6 q-13 1 -24 10 z" fill="#e48a1f" stroke="#7a4a12" stroke-width="2"/>';
      hiasan = '<path d="M108 30 l8 -5 M110 40 l9 0 M108 50 l8 5" stroke="#e48a1f" stroke-width="2.6" stroke-linecap="round"/>';
    }else if(eksp === "berpikir"){
      mata = '<circle cx="80" cy="42" r="9" fill="#fff" stroke="#3b2208" stroke-width="2"/>' +
             '<circle cx="82" cy="38" r="4.5" fill="#1d1307"/>' +
             '<path d="M71 30 l15 -4" stroke="#3b2208" stroke-width="2.6" stroke-linecap="round"/>';
      mulut = '<circle cx="99" cy="55" r="3.2" fill="#7a2e12" stroke="#3b2208" stroke-width="1.8"/>';
      sirip = '<path d="M50 26 q14 -12 26 -2 q-12 1 -22 8 z" fill="#e48a1f" stroke="#7a4a12" stroke-width="2"/>';
      hiasan = '<circle cx="104" cy="22" r="3" fill="none" stroke="#5b6b70" stroke-width="2"/>' +
               '<circle cx="111" cy="12" r="4.5" fill="none" stroke="#5b6b70" stroke-width="2"/>';
    }else{
      mata = '<circle cx="80" cy="42" r="9" fill="#fff" stroke="#3b2208" stroke-width="2"/>' +
             '<circle cx="81" cy="43" r="4.5" fill="#1d1307"/><circle cx="82.5" cy="41" r="1.4" fill="#fff"/>';
      mulut = '<path d="M94 55 q5 4 10 0" fill="none" stroke="#3b2208" stroke-width="2.4" stroke-linecap="round"/>';
      sirip = '<path d="M50 26 q14 -12 26 -2 q-12 1 -22 8 z" fill="#e48a1f" stroke="#7a4a12" stroke-width="2"/>';
    }
    return '<svg class="satu-svg" data-eksp="' + eksp + '" viewBox="0 0 124 96" role="img" ' +
      'aria-label="Satu, ikan pemandu — ' + NAMA_EKSP[eksp] + '">' +
      '<path d="M26 50 L5 30 Q11 50 5 70 Z" fill="#e48a1f" stroke="#7a4a12" stroke-width="2.2" stroke-linejoin="round"/>' +
      sirip +
      '<ellipse cx="62" cy="50" rx="44" ry="29" fill="#f6ad45" stroke="#7a4a12" stroke-width="2.4"/>' +
      '<ellipse cx="66" cy="61" rx="29" ry="13" fill="#ffdc95"/>' +
      '<path d="M44 26 q-8 24 0 48" fill="none" stroke="#d98a2b" stroke-width="2"/>' +
      '<text x="50" y="57" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="19" fill="#9a5a12">1</text>' +
      '<path d="M56 64 q8 10 16 2" fill="#e48a1f" stroke="#7a4a12" stroke-width="1.8" stroke-linejoin="round"/>' +
      mata + mulut + hiasan + "</svg>";
  }

  /* ---------- bank kalimat Satu ----------
     Kalimat penyemangat, bukan jawaban. Tidak ada kalimat yang menyebut
     isi jawaban; petunjuk khusus datang dari data langkah. */
  var KATA = {
    pembuka:[
      "Halo, aku Satu! Kita kerjakan pelan-pelan: satu langkah, satu layar.",
      "Siap? Aku temani. Aku tidak memberi jawaban — tapi petunjukku banyak.",
      "Ayo mulai! Kalau keliru, tidak apa-apa. Memperbaiki justru yang paling berharga.",
      "Hai! Ambil napas dulu. Kita mulai dari yang paling dasar."
    ],
    lanjut:[
      "Selamat datang kembali! Kita lanjut dari langkah terakhirmu.",
      "Kamu kembali! Pekerjaanmu tadi masih tersimpan — ayo lanjut."
    ],
    benar:[
      "Tepat! Kamu menemukannya sendiri.",
      "Mantap, itu benar.",
      "Bagus sekali — caramu jalan.",
      "Benar! Ayo ke langkah berikutnya.",
      "Yes! Teliti sekali."
    ],
    salah1:[
      "Hmm, belum pas. Coba lihat petunjuk ini.",
      "Belum tepat — dan itu wajar. Periksa lagi pelan-pelan.",
      "Hampir. Ada satu hal yang perlu dilihat ulang.",
      "Belum cocok. Petunjuknya ada di bawah, ya."
    ],
    salah2:[
      "Masih belum. Petunjuk kedua ini lebih dekat.",
      "Tidak apa-apa, kita coba dari sudut lain.",
      "Jangan menyerah — yang diperbaiki sendiri justru paling lama diingat.",
      "Coba buktikan dengan benda atau angka, jangan menebak."
    ],
    pulih:[
      "Kamu memperbaikinya sendiri! Ini yang paling berharga — poinnya paling besar.",
      "Luar biasa! Dari keliru jadi benar dengan usahamu sendiri.",
      "Inilah belajar yang sesungguhnya: menemukan kekeliruan, lalu meluruskannya.",
      "Hebat! Memperbaiki jawaban itu lebih sulit daripada benar sejak awal."
    ],
    selesai:[
      "Sesi selesai! Aku bangga padamu.",
      "Tuntas! Lihat berapa langkah yang kamu perbaiki sendiri.",
      "Selesai! Kamu bekerja seperti peneliti: menduga, memeriksa, memperbaiki."
    ],
    habis:[
      "Kesempatan untuk langkah ini habis. Diskusikan dengan kelompokmu dulu, ya.",
      "Saatnya berdiskusi. Bandingkan caramu dengan teman sekelompok, lalu minta guru membuka kunci."
    ],
    langkah:[
      "Langkah baru. Baca pelan-pelan, lalu kerjakan.",
      "Coba dulu sendiri. Kalau keliru, aku bantu dengan petunjuk.",
      "Pelan-pelan saja — aku di sini.",
      "Kamu pasti bisa. Perhatikan baik-baik, ya."
    ],
    belum:[
      "Isi dulu, baru kita periksa bersama.",
      "Aku menunggu jawabanmu dulu."
    ]
  };
  var terakhir = {};
  function kata(situasi){
    var d = KATA[situasi] || KATA.benar;
    if(d.length === 1) return d[0];
    var i;
    do{ i = Math.floor(Math.random() * d.length); }while(i === terakhir[situasi]);
    terakhir[situasi] = i;
    return d[i];
  }

  /* ---------- pembantu ---------- */
  function $(id){ return document.getElementById(id); }
  function el(tag, cls, html){
    var e = document.createElement(tag);
    if(cls) e.className = cls;
    if(html != null) e.innerHTML = html;
    return e;
  }
  function polos(html){ var d = document.createElement("div"); d.innerHTML = html || ""; return d.textContent || ""; }
  /* Status kotak umpan balik lama (fb-…): "ok" → benar, "bad" → salah,
     "hint" → belum (isian kosong, belum memindai, dsb.). */
  function bacaFb(x){
    var e = typeof x === "string" ? $(x) : x;
    if(!e) return "";
    var c = " " + e.className + " ";
    if(c.indexOf(" ok ") >= 0) return "benar";
    if(c.indexOf(" bad ") >= 0) return "salah";
    if(c.indexOf(" hint ") >= 0) return "belum";
    return "";
  }

  /* Elemen yang dipinjam: tanda komentar dipasang di tempat asalnya, lalu
     elemen dipindah ke layar langkah. kembalikan() menaruhnya lagi persis
     di tempat tanda itu. */
  function pinjam(ids, wadah){
    var hasil = [];
    (ids || []).forEach(function(id){
      var e = $(id);
      if(!e || !e.parentNode) return;
      var tanda = document.createComment("sesi:" + id);
      e.parentNode.insertBefore(tanda, e);
      e.classList.add("sesi-dipinjam");
      wadah.appendChild(e);
      hasil.push({ el:e, tanda:tanda });
    });
    return hasil;
  }
  function kembalikan(daftar){
    (daftar || []).forEach(function(x){
      if(x.tanda.parentNode){ x.tanda.parentNode.insertBefore(x.el, x.tanda); x.tanda.parentNode.removeChild(x.tanda); }
      x.el.classList.remove("sesi-dipinjam");
    });
  }

  /* ---------- jenis langkah ----------
     Setiap jenis: bangun(langkah, r, wadah, p) dan, bila jenis itu
     memeriksa sendiri, periksa(langkah, r, p). r = catatan langkah yang
     disimpan (salah, petunjuk, isi, …). */
  var JENIS = {};

  JENIS.info = {
    tombol:"Lanjut",
    bangun:function(L, r, w){
      if(L.gambar) w.appendChild(el("div", "sesi-gambar", L.gambar));
    },
    periksa:function(){ return { status:"benar", diam:true }; }
  };

  JENIS.pilih = {
    bangun:function(L, r, w, p){
      if(L.gambar) w.appendChild(el("div", "sesi-gambar", L.gambar));
      var daftar = el("div", "sesi-opsi" + (L.kisi ? " kisi" : ""));
      daftar.setAttribute("role", "radiogroup");
      if(L.tanya) daftar.setAttribute("aria-label", polos(L.tanya));
      var opsi = typeof L.opsi === "function" ? L.opsi(p) : L.opsi;
      r.dicoba = r.dicoba || {};
      opsi.forEach(function(o, i){
        var b = el("button", "sesi-pilihan");
        b.type = "button";
        b.setAttribute("role", "radio");
        b.setAttribute("aria-checked", r.isi === i ? "true" : "false");
        b.dataset.i = i;
        b.innerHTML = '<span class="sesi-tanda" aria-hidden="true"></span><span class="sesi-teks">' + o.t + "</span>";
        if(r.dicoba[i] && !o.benar){ b.dataset.hasil = "salah"; b.querySelector(".sesi-tanda").textContent = "✗"; }
        if(r.selesai && o.benar){ b.dataset.hasil = "benar"; b.querySelector(".sesi-tanda").textContent = "✓"; }
        b.addEventListener("click", function(){
          if(r.selesai || p.terkunci()) return;
          r.isi = i;
          Array.prototype.forEach.call(daftar.children, function(x){
            x.setAttribute("aria-checked", x === b ? "true" : "false");
          });
          p.bersihkanStatus();
          p.simpan();
        });
        daftar.appendChild(b);
      });
      w.appendChild(daftar);
      L._opsi = opsi;
      L._daftar = daftar;
    },
    periksa:function(L, r){
      if(r.isi == null || !L._opsi[r.isi]) return { status:"belum", pesan:"Pilih salah satu dulu." };
      var o = L._opsi[r.isi], b = L._daftar.children[r.isi];
      if(o.benar){
        b.dataset.hasil = "benar"; b.querySelector(".sesi-tanda").textContent = "✓";
        return { status:"benar", pesan:o.kata };
      }
      r.dicoba[r.isi] = true;
      b.dataset.hasil = "salah"; b.querySelector(".sesi-tanda").textContent = "✗";
      return { status:"salah", pesan:o.kata };
    }
  };

  /* susun: ketuk keping untuk memindahnya ke papan jawaban, ketuk lagi
     untuk mengembalikannya. Di layar besar keping juga bisa diseret. */
  JENIS.susun = {
    bangun:function(L, r, w, p){
      var keping = typeof L.keping === "function" ? L.keping(p) : L.keping;
      L._keping = keping;
      if(!Array.isArray(r.isi)) r.isi = [];
      var papan = el("div", "sesi-papan");
      papan.setAttribute("aria-label", "Kotak jawaban");
      papan.setAttribute("role", "group");
      var stok = el("div", "sesi-stok");
      stok.setAttribute("aria-label", "Keping yang tersedia");
      stok.setAttribute("role", "group");
      w.appendChild(el("div", "sesi-label", L.labelPapan || "Kotak jawaban"));
      w.appendChild(papan);
      w.appendChild(el("div", "sesi-label", L.labelStok || "Keping"));
      w.appendChild(stok);
      function gambar(){
        papan.innerHTML = ""; stok.innerHTML = "";
        if(!r.isi.length) papan.appendChild(el("span", "sesi-kosong", "Ketuk keping di bawah untuk menaruhnya di sini."));
        r.isi.forEach(function(ki, pos){ papan.appendChild(buatKeping(ki, true, pos)); });
        keping.forEach(function(k, ki){ if(r.isi.indexOf(ki) < 0) stok.appendChild(buatKeping(ki, false)); });
      }
      function buatKeping(ki, diPapan, pos){
        var b = el("button", "sesi-keping", keping[ki]);
        b.type = "button";
        b.draggable = true;
        b.setAttribute("aria-label", polos(keping[ki]) + (diPapan ? " — ketuk untuk mengembalikan" : " — ketuk untuk menaruh"));
        b.addEventListener("click", function(){
          if(r.selesai || p.terkunci()) return;
          if(diPapan) r.isi.splice(pos, 1); else r.isi.push(ki);
          p.bersihkanStatus(); p.simpan(); gambar();
        });
        b.addEventListener("dragstart", function(e){
          try{ e.dataTransfer.setData("text/plain", String(ki)); }catch(x){}
        });
        return b;
      }
      papan.addEventListener("dragover", function(e){ e.preventDefault(); });
      papan.addEventListener("drop", function(e){
        e.preventDefault();
        if(r.selesai || p.terkunci()) return;
        var ki = -1;
        try{ ki = +e.dataTransfer.getData("text/plain"); }catch(x){}
        if(ki >= 0 && r.isi.indexOf(ki) < 0){ r.isi.push(ki); p.bersihkanStatus(); p.simpan(); gambar(); }
      });
      gambar();
    },
    periksa:function(L, r, p){
      if(!r.isi.length) return { status:"belum", pesan:"Taruh keping ke kotak jawaban dulu." };
      var urutan = r.isi.map(function(ki){ return polos(L._keping[ki]); });
      return L.cek(urutan, p);
    }
  };

  /* ketik & ukur: isian sendiri (L.cek) atau meminjam isian lama (L.pinjam
     + L.periksa). Isian sendiri diingat di r.isi. */
  function bangunIsian(jenisInput){
    return {
      bangun:function(L, r, w, p){
        if(L.gambar) w.appendChild(el("div", "sesi-gambar", L.gambar));
        if(!L.cek) return;
        var baris = el("label", "sesi-isian");
        if(L.awalan) baris.appendChild(el("span", "sesi-awalan", L.awalan));
        var inp = el("input");
        inp.type = jenisInput; inp.className = "sesi-input";
        inp.autocomplete = "off"; inp.spellcheck = false;
        if(jenisInput === "number"){ inp.step = "any"; inp.min = "0"; inp.inputMode = "decimal"; }
        inp.placeholder = L.placeholder || "";
        inp.setAttribute("aria-label", polos(L.label || L.judul || "jawaban"));
        if(r.isi != null) inp.value = r.isi;
        inp.addEventListener("input", function(){ r.isi = inp.value; p.bersihkanStatus(); p.simpan(); });
        baris.appendChild(inp);
        if(L.satuan) baris.appendChild(el("span", "sesi-satuan", L.satuan));
        w.appendChild(baris);
        L._input = inp;
      },
      periksa:function(L, r, p){
        if(L._input){
          var v = String(L._input.value || "").trim();
          if(!v) return { status:"belum", pesan:L.kosong || "Isi dulu jawabanmu." };
          return L.cek(jenisInput === "number" ? parseFloat(v.replace(",", ".")) : v, p);
        }
        return { status:"benar" };
      }
    };
  }
  JENIS.ketik = bangunIsian("text");
  JENIS.ukur = bangunIsian("number");

  /* pindai: selalu meminjam alur kamera/simulasi/unggah/manual yang sudah
     ada. Pemeriksanya disediakan modul (L.periksa). */
  JENIS.pindai = {
    bangun:function(L, r, w){ if(L.gambar) w.appendChild(el("div", "sesi-gambar", L.gambar)); },
    periksa:function(){ return { status:"benar" }; }
  };

  /* refleksi: tidak dinilai benar/salah — cukup ditulis dengan kata-kata
     sendiri. L.simpanIsi(teks) menitipkannya ke modul (mis. Lembar Kerja). */
  JENIS.refleksi = {
    bangun:function(L, r, w, p){
      var ta = el("textarea", "sesi-refleksi");
      ta.maxLength = L.maks || 200;
      ta.placeholder = L.placeholder || "Tulis dengan kata-katamu sendiri…";
      ta.setAttribute("aria-label", polos(L.judul || "refleksi"));
      if(r.isi) ta.value = r.isi;
      ta.addEventListener("input", function(){ r.isi = ta.value; p.bersihkanStatus(); p.simpan(); });
      w.appendChild(ta);
      L._ta = ta;
    },
    periksa:function(L, r, p){
      var t = String(L._ta.value || "").trim();
      if(t.replace(/\s+/g, "").length < (L.min || 8))
        return { status:"belum", pesan:"Tulis minimal satu kalimat pendek dengan kata-katamu sendiri." };
      r.isi = t;
      if(L.simpanIsi) L.simpanIsi(t, p);
      return { status:"benar", pesan:L.tanggapan };
    }
  };

  /* ---------- suara & gerak (lapisan HIDUP, boleh absen) ---------- */
  function hidup(aksi){
    var H = window.Hidup;
    if(!H || typeof H[aksi] !== "function") return;
    try{ H[aksi].apply(H, [].slice.call(arguments, 1)); }catch(e){}
  }

  /* XP bawaan jenis langkah yang memeriksa sendiri. Langkah yang meminjam
     pemeriksa lama (ketik/ukur/pindai tanpa `cek`) tidak diberi XP di sini,
     karena pemeriksa lama sudah memberi poinnya sendiri — tidak dihitung
     dua kali. Memperbaiki menambah def.xpPulih, lebih besar dari XP dasar. */
  var XP_BAWAAN = { pilih:4, susun:6, ketik:4, ukur:4, refleksi:4 };

  /* ---------- pemain sesi ---------- */
  var kini = null;   // hanya satu sesi terbuka pada satu waktu

  function statusSimpan(kunci){
    var d = bacaJSON(kunci);
    if(!d || d.v !== 1) d = { v:1, aktif:null, tuntas:{} };
    if(!d.tuntas) d.tuntas = {};
    return d;
  }

  function mulai(def, opsi){
    opsi = opsi || {};
    if(kini) kini.tutup(true);
    var simpanan = statusSimpan(def.kunci);
    var lanjut = !!(simpanan.aktif && simpanan.aktif.id === def.id && !opsi.baru);
    var S = lanjut ? simpanan.aktif : { id:def.id, i:0, r:{}, xp:0, xpAwal:def.xpModul ? def.xpModul() : 0 };
    var LANGKAH = def.langkah;
    if(S.i >= LANGKAH.length) S.i = LANGKAH.length - 1;
    var dipinjam = [], tahap = "jawab";   // jawab · benar · salah · belum · kunci · akhir

    /* kerangka layar */
    var akar = el("div", "sesi");
    akar.setAttribute("role", "dialog");
    akar.setAttribute("aria-label", "Sesi terpandu: " + polos(def.judul));
    akar.dataset.sesi = def.id;
    akar.innerHTML =
      '<div class="sesi-atas">' +
        '<button type="button" class="sesi-keluar" aria-label="Keluar dari sesi"><span aria-hidden="true">✕</span> <span>Keluar</span></button>' +
        '<div class="sesi-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-label="Kemajuan sesi"><i></i></div>' +
        '<span class="sesi-hitung"></span>' +
      "</div>" +
      '<div class="sesi-badan">' +
        '<aside class="sesi-pemandu"><div class="sesi-satu"></div>' +
          '<div class="sesi-balon" aria-live="polite"></div></aside>' +
        '<section class="sesi-langkah"><div class="sesi-judulsesi"></div><div class="sesi-isi"></div></section>' +
      "</div>" +
      '<div class="sesi-bawah"><div class="sesi-bawah-dalam">' +
        '<div class="sesi-pesan" aria-live="polite"></div>' +
        '<div class="sesi-tombol"><button type="button" class="sesi-lewati hide"></button>' +
        '<button type="button" class="sesi-utama">Periksa</button></div>' +
      "</div></div>";
    var q = function(s){ return akar.querySelector(s); };
    var isi = q(".sesi-isi"), pesan = q(".sesi-pesan"), bawah = q(".sesi-bawah");
    var utama = q(".sesi-utama"), lewati = q(".sesi-lewati");
    q(".sesi-judulsesi").innerHTML = def.judul;
    if(window.Hidup && Hidup.tombolSuara){
      try{ q(".sesi-atas").appendChild(Hidup.tombolSuara("sesi-keluar")); }catch(e){}
    }
    document.body.appendChild(akar);
    document.body.classList.add("sesi-buka");
    /* def.pinjamAtas: alat yang menemani sepanjang sesi (mis. penghitung
       waktu Modul 2), dipinjam ke bilah atas dan dikembalikan saat tutup. */
    var dipinjamAtas = [];
    if(def.pinjamAtas){
      var wa = el("div", "sesi-atasalat");
      q(".sesi-atas").insertBefore(wa, q(".sesi-hitung"));
      dipinjamAtas = pinjam(def.pinjamAtas, wa);
    }

    function simpan(){
      var d = statusSimpan(def.kunci);
      d.aktif = S;
      tulisJSON(def.kunci, d);
    }
    function catatan(L){ if(!S.r[L.id]) S.r[L.id] = { salah:0, petunjuk:0, selesai:false, dibuka:0 }; return S.r[L.id]; }

    function satu(eksp, teks){
      q(".sesi-satu").innerHTML = satuSVG(eksp);
      q(".sesi-balon").innerHTML = teks || "";
    }
    function batasLangkah(L){ return L.batas !== undefined ? L.batas : (def.batas || null); }
    function terkunci(){
      var L = LANGKAH[S.i], r = catatan(L);
      /* Modul boleh memakai kuncinya sendiri (Modul 4: MI.kunci). Bila
         def.terkunci mengembalikan null/undefined, batas sesi yang berlaku. */
      if(def.terkunci){ var t = def.terkunci(L, r); if(t !== null && t !== undefined) return !!t; }
      var b = batasLangkah(L);
      return !!(b && !r.selesai && r.salah - r.dibuka * b >= b);
    }
    /* perbaikiKe: nama langkah, atau fungsi(p) yang menentukannya saat itu. */
    function indeksPerbaiki(L){
      var id = typeof L.perbaikiKe === "function" ? L.perbaikiKe(pemain) : L.perbaikiKe;
      var k = -1;
      if(id) LANGKAH.forEach(function(x, j){ if(x.id === id) k = j; });
      return k;
    }
    function bersihkanStatus(){
      if(tahap === "salah" || tahap === "belum"){ tahap = "jawab"; aturBawah(); }
    }

    function aturBawah(teks){
      var L = LANGKAH[S.i], r = catatan(L);
      bawah.dataset.status = tahap === "jawab" ? "" : tahap;
      if(teks !== undefined) pesan.innerHTML = teks;
      else if(tahap === "jawab") pesan.innerHTML = "";
      lewati.classList.add("hide");
      utama.disabled = false;
      if(tahap === "akhir"){ utama.textContent = def.tombolAkhir || "Selesai"; return; }
      if(tahap === "kunci"){ utama.textContent = "Buka kunci"; return; }
      if(tahap === "benar" || r.selesai){ utama.textContent = "Lanjut"; return; }
      if(tahap === "salah"){ utama.textContent = indeksPerbaiki(L) >= 0 ? "Perbaiki" : "Coba lagi"; return; }
      utama.textContent = L.tombol || JENIS[L.jenis].tombol || "Periksa";
      if(L.lewati){ lewati.textContent = L.lewati; lewati.classList.remove("hide"); }
    }

    function tinggalkan(){
      var L = LANGKAH[S.i];
      if(L && L.tinggal) try{ L.tinggal(pemain); }catch(e){}
      kembalikan(dipinjam); dipinjam = [];
    }

    function tampil(i, arah){
      tinggalkan();
      S.i = Math.max(0, Math.min(LANGKAH.length - 1, i));
      var L = LANGKAH[S.i], r = catatan(L);
      tahap = r.selesai ? "benar" : "jawab";
      isi.innerHTML = "";
      isi.className = "sesi-isi " + (arah < 0 ? "masuk-kiri" : "masuk");
      void isi.offsetWidth;
      var kepala = el("div", "sesi-kepala");
      /* Langkah yang sedang tidak berlaku (lewatiBila) tidak ikut dihitung,
         supaya nomornya tidak melompat. */
      var tampak = LANGKAH.filter(function(x){ return x === L || !x.lewatiBila || !x.lewatiBila(pemain); });
      var ke = tampak.indexOf(L);
      kepala.appendChild(el("div", "sesi-nomor", "Langkah " + (ke + 1) + " dari " + tampak.length));
      if(L.judul) kepala.appendChild(el("h2", "sesi-judul", L.judul));
      isi.appendChild(kepala);
      if(L.teks) isi.appendChild(el("div", "sesi-teks", typeof L.teks === "function" ? L.teks(pemain) : L.teks));
      if(L.tanya) isi.appendChild(el("div", "sesi-tanya", typeof L.tanya === "function" ? L.tanya(pemain) : L.tanya));
      var w = el("div", "sesi-kerja");
      isi.appendChild(w);
      JENIS[L.jenis].bangun(L, r, w, pemain);
      if(L.pinjam){
        var wp = el("div", "sesi-pinjaman");
        w.appendChild(wp);
        dipinjam = pinjam(typeof L.pinjam === "function" ? L.pinjam(pemain) : L.pinjam, wp);
        /* Siswa mengubah sesuatu di alat lama (memindai ulang, menekan − +,
           mengetik ulang) → status Periksa sebelumnya tidak berlaku lagi. */
        wp.addEventListener("input", bersihkanStatus);
        wp.addEventListener("click", function(e){ if(e.target.closest("button, input, select")) bersihkanStatus(); });
      }
      if(L.masuk) L.masuk(pemain, r);
      var persen = Math.round(100 * ke / tampak.length);
      q(".sesi-bar > i").style.width = persen + "%";
      q(".sesi-bar").setAttribute("aria-valuenow", persen);
      q(".sesi-hitung").textContent = (ke + 1) + "/" + tampak.length;
      if(arah !== 0) hidup("bunyi", "geser");
      if(L.satu) satu(L.satu.eksp || "netral", typeof L.satu.teks === "function" ? L.satu.teks(pemain) : L.satu.teks);
      else if(arah !== 0) satu("netral", L.bisik || kata("langkah"));
      if(terkunci()){ tahap = "kunci"; tampilKunci(); }
      else aturBawah();
      simpan();
      var fokus = isi.querySelector(".sesi-input, .sesi-refleksi, .sesi-pilihan, .sesi-keping");
      if(fokus && !("ontouchstart" in window)) try{ fokus.focus({ preventScroll:true }); }catch(e){}
      isi.parentNode.scrollTop = 0;
      if(akar.querySelector(".sesi-badan")) akar.querySelector(".sesi-badan").scrollTop = 0;
    }

    function petunjukKe(L, r, res){
      var daftar = res.petunjuk ? [].concat(res.petunjuk) : (L.petunjuk || []);
      if(!daftar.length) return "";
      var n = Math.min(r.salah - r.dibuka * (batasLangkah(L) || 0), daftar.length);
      if(n < 1) n = 1;
      var p = daftar[n - 1];
      return typeof p === "function" ? p(pemain) : p;
    }

    function tampilKunci(){
      var L = LANGKAH[S.i];
      satu("berpikir", kata("habis"));
      tahap = "kunci";
      hidup("bunyi", "kunci");
      aturBawah('<div class="sesi-status"><span aria-hidden="true">🔒</span> <b>Kesempatan habis.</b></div>' +
        "<p>Diskusikan dengan kelompokmu, lalu minta guru membuka kunci.</p>" +
        '<input type="text" class="sesi-kodeguru" autocomplete="off" placeholder="kode guru" aria-label="kode guru">' +
        '<div class="sesi-kodepesan" aria-live="polite"></div>');
      if(L.saatKunci) L.saatKunci(pemain);
    }
    function cobaBukaKunci(){
      var L = LANGKAH[S.i], r = catatan(L);
      var inp = akar.querySelector(".sesi-kodeguru");
      var v = inp ? String(inp.value || "").toUpperCase().replace(/\s+/g, "") : "";
      var out = akar.querySelector(".sesi-kodepesan");
      if(!v){ if(out) out.textContent = "Minta gurumu mengetik kodenya."; return; }
      var ok = def.bukaKunci ? def.bukaKunci(v, L, r) : (v === (typeof def.kodeGuru === "function" ? def.kodeGuru(L) : def.kodeGuru));
      if(!ok){ if(out) out.textContent = "✗ Kode guru belum tepat."; return; }
      r.dibuka++;
      tahap = "jawab"; simpan();
      hidup("bunyi", "buka");
      var ke = indeksPerbaiki(L);
      if(ke >= 0){ catatan(LANGKAH[ke]).selesai = false; tampil(ke, -1); }
      satu("semangat", "Kunci terbuka. Pakai hasil diskusi kelompokmu — kamu pasti bisa.");
      aturBawah();
    }

    function periksa(){
      var L = LANGKAH[S.i], r = catatan(L);
      if(terkunci()){ tampilKunci(); return; }
      var res;
      try{
        res = L.periksa ? L.periksa(pemain, r) : JENIS[L.jenis].periksa(L, r, pemain);
      }catch(e){
        res = { status:"belum", pesan:"Ada yang belum siap di langkah ini. Coba sekali lagi." };
        if(window.console) console.warn(e);
      }
      if(!res) res = { status:"belum" };
      var pesanModul = res.pesan ? (typeof res.pesan === "function" ? res.pesan(pemain) : res.pesan) : "";

      if(res.status === "belum"){
        tahap = "belum";
        hidup("bunyi", "petunjuk");
        satu("netral", pesanModul || kata("belum"));
        aturBawah('<div class="sesi-status"><span aria-hidden="true">ℹ</span> ' + (pesanModul || "Belum ada yang bisa diperiksa.") + "</div>");
        return;
      }
      if(res.status === "benar"){
        var pulih = r.salah > 0;
        r.selesai = true; tahap = "benar";
        var xp = L.xp !== undefined ? L.xp : (XP_BAWAAN[L.jenis] && (L.jenis !== "ketik" && L.jenis !== "ukur" || L.cek) ? XP_BAWAAN[L.jenis] : 0);
        if(pulih && xp > 0) xp += def.xpPulih || 0;
        if(xp > 0){
          S.xp += xp;
          if(def.tambahXp) def.tambahXp(xp, pulih ? "Kamu memperbaiki langkah ini sendiri." : "Langkah selesai.");
        }
        if(L.selesai) L.selesai(pemain, r, pulih);
        if(res.diam && !pesanModul){
          simpan(); lanjutKe(); return;
        }
        satu(pulih ? "bangga" : "semangat", pulih ? kata("pulih") : kata("benar"));
        hidup("bunyi", pulih ? "pulih" : "benar");
        hidup("lompat", q(".sesi-satu"));
        hidup("rayakan", utama, pulih ? "besar" : "kecil");
        aturBawah('<div class="sesi-status"><span aria-hidden="true">✓</span> <b>' +
          (pulih ? "Diperbaiki sendiri!" : "Benar!") + "</b>" + (xp > 0 ? ' <span class="sesi-xp">+' + xp + " XP</span>" : "") +
          "</div>" + (pesanModul ? "<p>" + pesanModul + "</p>" : ""));
        simpan();
        return;
      }
      /* salah */
      r.salah++;
      var pt = petunjukKe(L, r, res);
      if(pt) r.petunjuk++;
      var urut = r.salah - r.dibuka * (batasLangkah(L) || 0);
      tahap = "salah";
      satu("berpikir", urut <= 1 ? kata("salah1") : kata("salah2"));
      hidup("bunyi", "salah");
      hidup("goyang", isi.querySelector(".sesi-kerja") || isi);
      var label = pt ? "Petunjuk " + Math.min(urut, (res.petunjuk ? [].concat(res.petunjuk) : L.petunjuk || []).length) : "";
      aturBawah('<div class="sesi-status"><span aria-hidden="true">✗</span> <b>Belum tepat.</b></div>' +
        (pesanModul ? "<p>" + pesanModul + "</p>" : "") +
        (pt ? '<p class="sesi-petunjuk"><b>' + label + ":</b> " + pt + "</p>" : ""));
      if(L.saatSalah) L.saatSalah(pemain, r);
      simpan();
      if(terkunci()){
        var sebelum = pesan.innerHTML;
        tampilKunci();
        pesan.innerHTML = sebelum + pesan.innerHTML;
      }
    }

    /* L.lewatiBila(p) → true: langkah itu tidak berlaku saat ini (mis. opsi
       guru mematikannya), dilompati ke depan dan dihitung selesai. */
    function lanjutKe(){
      var j = S.i + 1;
      while(j < LANGKAH.length && LANGKAH[j].lewatiBila && LANGKAH[j].lewatiBila(pemain)){
        catatan(LANGKAH[j]).selesai = true; j++;
      }
      if(j < LANGKAH.length){ tampil(j, 1); return; }
      akhir();
    }

    function ringkasan(){
      var diperbaiki = 0, petunjuk = 0;
      LANGKAH.forEach(function(L){
        var r = S.r[L.id]; if(!r) return;
        if(r.selesai && r.salah > 0) diperbaiki++;
        petunjuk += r.petunjuk || 0;
      });
      var xp = def.xpModul ? Math.max(0, def.xpModul() - S.xpAwal) : S.xp;
      return { diperbaiki:diperbaiki, petunjuk:petunjuk, xp:xp, langkah:LANGKAH.length };
    }

    function akhir(){
      tinggalkan();
      tahap = "akhir";
      var R = ringkasan();
      isi.innerHTML = "";
      isi.className = "sesi-isi masuk";
      q(".sesi-bar > i").style.width = "100%";
      q(".sesi-bar").setAttribute("aria-valuenow", 100);
      q(".sesi-hitung").textContent = LANGKAH.length + "/" + LANGKAH.length;
      var h = '<div class="sesi-kepala"><div class="sesi-nomor">Sesi selesai</div>' +
        '<h2 class="sesi-judul">' + (def.judulAkhir || "Kerja bagus!") + "</h2></div>" +
        '<div class="sesi-ringkas">' +
          '<div class="sesi-angka utama"><b>' + R.diperbaiki + '</b><span>langkah diperbaiki sendiri</span></div>' +
          '<div class="sesi-angka"><b>' + R.petunjuk + '</b><span>petunjuk dipakai</span></div>' +
          '<div class="sesi-angka"><b>+' + R.xp + '</b><span>XP (jejak)</span></div>' +
        "</div>" +
        '<p class="sesi-catatan">XP terbesar diberikan untuk <b>memperbaiki</b> jawaban yang sempat keliru — ' +
        "bukan untuk kecepatan.</p>" + (def.teksAkhir ? '<div class="sesi-teks">' + def.teksAkhir + "</div>" : "");
      isi.innerHTML = h;
      satu("bangga", kata("selesai"));
      hidup("bunyi", "selesai");
      hidup("lompat", q(".sesi-satu"));
      hidup("rayakan", null, "besar");
      var d = statusSimpan(def.kunci);
      d.tuntas[def.id] = { diperbaiki:R.diperbaiki, petunjuk:R.petunjuk, xp:R.xp };
      d.aktif = null;
      tulisJSON(def.kunci, d);
      aturBawah("");
      pemain.ringkasan = R;
    }

    utama.addEventListener("click", function(){
      var L = LANGKAH[S.i], r = catatan(L);
      if(tahap === "akhir"){ tutup(); if(def.selesai) def.selesai(pemain.ringkasan, pemain); return; }
      if(tahap === "kunci"){ cobaBukaKunci(); return; }
      if(tahap === "benar" || r.selesai){ lanjutKe(); return; }
      if(tahap === "salah"){
        if(L.perbaikiKe){
          var k = indeksPerbaiki(L);
          if(k >= 0){
            var rk = catatan(LANGKAH[k]);
            rk.selesai = false;
            tampil(k, -1);
            satu("berpikir", "Perbaiki di sini, lalu kita periksa lagi bersama.");
            return;
          }
        }
        tahap = "jawab"; aturBawah();
        var f = isi.querySelector(".sesi-input, .sesi-refleksi");
        if(f) try{ f.focus(); }catch(e){}
        return;
      }
      periksa();
    });
    lewati.addEventListener("click", function(){
      var L = LANGKAH[S.i], r = catatan(L);
      r.dilewati = true; r.selesai = true;
      if(L.saatLewati) L.saatLewati(pemain);
      lanjutKe();
    });
    q(".sesi-keluar").addEventListener("click", function(){
      simpan();
      tutup();
      if(def.keluar) def.keluar(pemain);
    });
    akar.addEventListener("keydown", function(e){
      if(e.key === "Enter" && e.target && e.target.classList &&
         (e.target.classList.contains("sesi-input") || e.target.classList.contains("sesi-kodeguru"))){
        e.preventDefault(); utama.click();
      }
      if(e.key === "Escape") q(".sesi-keluar").focus();
    });

    function tutup(diam){
      tinggalkan();
      kembalikan(dipinjamAtas); dipinjamAtas = [];
      if(akar.parentNode) akar.parentNode.removeChild(akar);
      document.body.classList.remove("sesi-buka");
      if(kini === pemain) kini = null;
    }

    var pemain = {
      def:def, S:S, akar:akar,
      satu:satu, simpan:simpan, terkunci:terkunci, bersihkanStatus:bersihkanStatus,
      ke:function(id){
        var k = -1;
        LANGKAH.forEach(function(x, j){ if(x.id === id) k = j; });
        if(k >= 0) tampil(k, k < S.i ? -1 : 1);
      },
      langkah:function(){ return LANGKAH[S.i]; },
      catatan:function(id){
        var L = null;
        LANGKAH.forEach(function(x){ if(x.id === id) L = x; });
        return L ? catatan(L) : null;
      },
      periksa:periksa, lanjut:lanjutKe, tutup:tutup,
      tahap:function(){ return tahap; }
    };
    kini = pemain;
    tampil(S.i, 0);
    if(!LANGKAH[S.i].satu) satu("semangat", lanjut ? kata("lanjut") : kata("pembuka"));
    return pemain;
  }

  window.Sesi = {
    versi:1,
    aktif:aktif, klasik:klasik, aturKlasik:aturKlasik, bahasaId:bahasaId,
    satuSVG:satuSVG, KATA:KATA, kata:kata, bacaFb:bacaFb,
    mulai:mulai,
    kini:function(){ return kini; },
    status:function(kunci){ return statusSimpan(kunci); },
    hapus:function(kunci){ hapusKunci(kunci); },
    tandaiTuntas:function(kunci, id){ var d = statusSimpan(kunci); d.tuntas[id] = d.tuntas[id] || {}; tulisJSON(kunci, d); }
  };
})();
