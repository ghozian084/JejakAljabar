const { chromium } = require('playwright');
const BASE='http://localhost:8765/', OUT=__dirname+'/../';
(async()=>{
  const b=await chromium.launch();
  const ctx=await b.newContext({viewport:{width:1366,height:768},deviceScaleFactor:2,locale:'id-ID'});
  const p=await ctx.newPage(); p.on('pageerror',e=>console.log('ERR',e.message));
  await p.goto(BASE+'index.html'); await p.waitForTimeout(500);
  await p.fill('#inNama','Kelompok 1'); await p.click('#btnNama'); await p.waitForTimeout(200);
  const r=await p.evaluate(()=>{const a=document.getElementById('aspek').getBoundingClientRect(); return {top:a.top+scrollY,bottom:a.bottom+scrollY,h:document.body.scrollHeight};});
  console.log(r);
  await p.screenshot({path:OUT+'01-halaman-utama.png',fullPage:true,clip:{x:0,y:0,width:1366,height:Math.ceil(r.bottom)+14}});
  await b.close();
})();
