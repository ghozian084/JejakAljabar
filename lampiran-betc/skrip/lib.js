/* Pembantu tangkapan layar lampiran naskah: konteks 1366×768, skala 2, bahasa Indonesia,
   sesi terpandu (bukan klasik), nama "Kelompok 1". Peladen: npm run build, lalu
   (cd public && python3 -m http.server 8765). Jalankan tiap skrip dengan node dari folder ini. */
const { chromium } = require('playwright');
exports.BASE='http://localhost:8765/'; exports.OUT=''+__dirname+'/../';
exports.buka = async (b, f, init) => {
  const ctx=await b.newContext({viewport:{width:1366,height:768},deviceScaleFactor:2,locale:'id-ID'});
  await ctx.addInitScript(() => { try{ localStorage.setItem('jejak.nama.v1', JSON.stringify({v:1,nama:'Kelompok 1'})); }catch(e){} });
  if(init) await ctx.addInitScript(init);
  const p=await ctx.newPage(); p.on('pageerror',e=>console.log('PAGEERR',e.message));
  p.on('console',m=>{ if(m.type()==='error') console.log('CONSOLE',m.text()); });
  await p.goto(exports.BASE+f); await p.waitForTimeout(500);
  return {p,ctx};
};
exports.chromium=chromium;
