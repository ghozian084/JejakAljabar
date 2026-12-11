/* =====================================================================
   SERVICE WORKER — luring tanpa instalasi.
   Kunjungan pertama menyimpan semua berkas media ke cache; kunjungan
   berikutnya disajikan dari cache (lalu diperbarui diam-diam bila ada
   jaringan). Tidak ada CDN dan tidak ada font luar: semua aset media
   memang sudah ada di berkas-berkas ini.
   Naikkan VERSI setiap kali berkas media berubah.
   ===================================================================== */
const VERSI = "jejak-lomba-2026-12-10a";
const ASET = [
  "./", "index.html", "jejak-aljabar.html", "ar-ukur.html", "latihan.html",
  "ar-ekspresi.html", "sesi-contoh.html", "config.js"
];

self.addEventListener("install", function(e){
  e.waitUntil(caches.open(VERSI).then(function(c){ return c.addAll(ASET); })
    .then(function(){ return self.skipWaiting(); }));
});

self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(k){
    return Promise.all(k.filter(function(n){ return n !== VERSI; }).map(function(n){ return caches.delete(n); }));
  }).then(function(){ return self.clients.claim(); }));
});

self.addEventListener("fetch", function(e){
  const req = e.request;
  if(req.method !== "GET") return;
  const url = new URL(req.url);
  if(url.origin !== self.location.origin) return;        // media tidak memuat apa pun dari luar
  e.respondWith(caches.open(VERSI).then(function(c){
    return c.match(req, { ignoreSearch:true }).then(function(simpan){
      const segar = fetch(req).then(function(r){
        if(r && r.ok && r.type === "basic") c.put(req, r.clone());
        return r;
      }).catch(function(){ return simpan || c.match("index.html"); });
      return simpan || segar;
    });
  }));
});
