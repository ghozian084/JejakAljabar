/* =====================================================================
   KONFIGURASI MEDIA — dimuat paling awal di setiap halaman.

   MODE_LOMBA = true  → versi untuk lomba BETC 2026:
     · tidak ada tautan/permintaan ke domain lain (pengguna tidak keluar
       dari media), mode model bahasa Budi dimatikan;
     · "Bagikan ke WhatsApp" diganti tombol "Salin kode";
     · teks antarmuka menyebut "computer vision".
   MODE_LOMBA = false → semua fitur versi arsip kembali aktif
     (lihat ARSIP.md). Fitur TIDAK dihapus, hanya dinonaktifkan.

   Uji boleh menimpa lewat window.JEJAK_LOMBA (true/false) sebelum berkas
   ini dimuat. Bila berkas ini hilang, halaman menganggap mode lomba
   AKTIF (pilihan paling aman): lihat fungsi lomba() di tiap halaman.
   ===================================================================== */
const MODE_LOMBA = true;

(function(){
  "use strict";
  if(typeof window.JEJAK_LOMBA !== "boolean") window.JEJAK_LOMBA = MODE_LOMBA;
  var LOMBA = window.JEJAK_LOMBA;
  if(LOMBA) document.documentElement.classList.add("mode-lomba");
  /* Elemen .hanya-lomba tampil hanya di mode lomba; .tanpa-lomba sebaliknya. */
  try{
    var gaya = document.createElement("style");
    gaya.textContent = ".mode-lomba .tanpa-lomba{display:none!important}" +
      "html:not(.mode-lomba) .hanya-lomba{display:none!important}";
    (document.head || document.documentElement).appendChild(gaya);
  }catch(e){}

  /* Luring tanpa instalasi: service worker menyimpan semua berkas media
     setelah kunjungan pertama. Hanya di http(s) — dari file:// peramban
     menolak service worker, dan media memang sudah berjalan luring. */
  try{
    if("serviceWorker" in navigator && /^https?:$/.test(location.protocol)){
      window.addEventListener("load", function(){
        navigator.serviceWorker.register("sw.js").catch(function(){});
      });
    }
  }catch(e){}

  if(!LOMBA) return;
  /* Penjaga tautan: dalam mode lomba tidak ada tautan yang membawa
     pengguna ke domain lain atau membuka tab baru. Tautan antarhalaman
     media (asal yang sama) tetap jalan. */
  function luar(a){
    var h = a.getAttribute("href");
    if(!h || h.charAt(0) === "#") return false;
    try{
      var u = new URL(h, location.href);
      if(u.protocol === "blob:" || u.protocol === "data:") return false;
      if(u.protocol === "mailto:" || u.protocol === "tel:" || u.protocol === "intent:") return true;
      return u.origin !== location.origin;
    }catch(e){ return true; }
  }
  document.addEventListener("click", function(ev){
    var a = ev.target && ev.target.closest ? ev.target.closest("a[href]") : null;
    if(!a) return;
    if(luar(a)){ ev.preventDefault(); ev.stopPropagation(); return; }
    if(a.target && a.target !== "_self") a.removeAttribute("target");
  }, true);
  try{
    var bukaAsli = window.open;
    window.open = function(u){
      try{ if(u && new URL(u, location.href).origin !== location.origin) return null; }catch(e){ return null; }
      return bukaAsli.apply(window, arguments);
    };
  }catch(e){}
})();
