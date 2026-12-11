// =====================================================================
// SALIN SESI — alat pengembang, bukan bagian media.
// sesi.css dan sesi.js adalah sumber resmi kerangka sesi terpandu. Setiap
// modul tetap SATU berkas HTML (aturan proyek: jalan dari file:// tanpa
// berkas lain), jadi isinya disalin ke dalam berkas modul di antara
// penanda:
//     /*<SESI-CSS>*/ … /*</SESI-CSS>*/     di dalam <style>
//     /*<SESI-JS>*/  … /*</SESI-JS>*/      di dalam <script>
// Penanda TEMA-CSS / TEMA-JS (cuplikan tema) hanya dipakai halaman
// contoh sesi-contoh.html.
// Penanda HIDUP-JS (suara + gerak, sumber: hidup.js) ada di SEMUA halaman
// media: index.html, partC.html (Modul 1), ar-ukur.html, tail3.html
// (Modul 3), ar-ekspresi.html, dan sesi-contoh.html.

// Jalankan:  node salin-sesi.js
// Lalu `npm run build` bila partA/partC ikut berubah.
// test-sesi.js gagal bila ada salinan yang tertinggal.
// =====================================================================
const fs = require("fs");
const path = require("path");
const D = __dirname;
const SUMBER = {
  "SESI-CSS": fs.readFileSync(path.join(D, "sesi.css"), "utf8"),
  "SESI-JS":  fs.readFileSync(path.join(D, "sesi.js"), "utf8"),
  "TEMA-CSS": fs.readFileSync(path.join(D, "tema-css.txt"), "utf8"),
  "TEMA-JS":  fs.readFileSync(path.join(D, "tema-js.txt"), "utf8"),
  "HIDUP-JS": fs.readFileSync(path.join(D, "hidup.js"), "utf8")
};
const SASARAN = ["sesi-contoh.html", "ar-ekspresi.html", "ar-ukur.html", "partA.html", "partC.html",
                 "index.html", "tail3.html"];

let ubah = 0;
SASARAN.forEach(function(f){
  const p = path.join(D, f);
  if(!fs.existsSync(p)) return;
  let s = fs.readFileSync(p, "utf8"), asal = s, n = 0;
  Object.keys(SUMBER).forEach(function(k){
    const buka = "/*<" + k + ">*/", tutup = "/*</" + k + ">*/";
    let i = s.indexOf(buka);
    while(i >= 0){
      const j = s.indexOf(tutup, i);
      if(j < 0) throw new Error(f + ": penanda " + tutup + " tidak ditemukan");
      s = s.slice(0, i + buka.length) + "\n" + SUMBER[k].replace(/\s+$/, "") + "\n" + s.slice(j);
      n++;
      i = s.indexOf(buka, i + buka.length + SUMBER[k].length + 2 + tutup.length);
    }
  });
  if(s !== asal){ fs.writeFileSync(p, s); ubah++; }
  if(n) console.log((s !== asal ? "diperbarui  " : "sudah sama  ") + f + " (" + n + " salinan)");
});
console.log(ubah ? "selesai — " + ubah + " berkas diperbarui" : "selesai — tidak ada yang berubah");
