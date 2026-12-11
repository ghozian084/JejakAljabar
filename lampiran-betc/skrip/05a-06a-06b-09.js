const L=require('./lib.js');
(async()=>{ const b=await L.chromium.launch();
  const bersih=async p=>{ await p.evaluate(()=>{document.querySelectorAll('.toast').forEach(t=>t.remove());}); await p.waitForTimeout(250); };
  // 05a: garis p dan l dari kamera (langkah pindai)
  { const {p,ctx}=await L.buka(b,'ar-ukur.html');
    const U=async()=>{await p.click('.sesi-utama'); await p.waitForTimeout(450);};
    await p.click('#btnSesi'); await p.waitForTimeout(400); await U();
    await p.click('.sesi-pilihan[data-i="0"]'); await U(); await U();
    await p.fill('.sesi-input','2p + 2l'); await U();
    await p.click('.sesi #btnSim'); await p.waitForTimeout(200); await p.click('.sesi #btnDetect'); await p.waitForTimeout(400);
    await p.click('.sesi-utama'); await p.waitForTimeout(600);
    const y=await p.evaluate(()=>{const e=document.querySelector('.sesi #panggung'); return e.getBoundingClientRect().top+scrollY;});
    await p.evaluate(y=>scrollTo(0,Math.max(0,y-140)),y); await bersih(p);
    await p.screenshot({path:L.OUT+'05a-m2-garis-kamera.png'}); await ctx.close(); }
  // 06a + 06b
  { const {p,ctx}=await L.buka(b,'ar-ekspresi.html');
    const U=async()=>{await p.click('.sesi-utama'); await p.waitForTimeout(450);};
    await p.evaluate(()=>{ const h=document.getElementById('huruf'); h.value='x'; h.dispatchEvent(new Event('input',{bubbles:true})); });
    await p.click('#btnSesi'); await p.waitForTimeout(450); await U(); await U();
    await p.fill('#jwb','x'); await U();
    let jm;
    for(let i=0;i<30;i++){ await p.click('.sesi #btnSim'); await p.waitForTimeout(200); await p.click('.sesi #btnPindai'); await p.waitForTimeout(300);
      const s=await p.evaluate(()=>[__ae.ST.sq,__ae.ST.ci]); if(s[0]===2&&s[1]===3){ jm='2x + 3'; break; } }
    if(!jm){ const s=await p.evaluate(()=>[__ae.ST.sq,__ae.ST.ci]); jm=(s[0]===1?'':s[0])+'x + '+s[1]; }
    console.log('M4',jm);
    await p.evaluate(() => Sesi.kini().ke('tulis')); await p.waitForTimeout(450);
    await p.fill('#jwb', jm); await p.evaluate(()=>scrollTo(0,0)); await bersih(p);
    await p.screenshot({path:L.OUT+'06a-m4-tulis.png'});
    await U(); await p.click('.sesi-utama'); await p.waitForTimeout(700);
    console.log(await p.getAttribute('.sesi-bawah','data-status'));
    const y=await p.evaluate(()=>{const e=document.querySelector('.sesi #kameraAlat')||document.querySelector('.sesi canvas'); return e.getBoundingClientRect().top+scrollY;});
    await p.evaluate(y=>scrollTo(0,Math.max(0,y-150)),y); await bersih(p);
    await p.screenshot({path:L.OUT+'06b-m4-periksa.png'}); await ctx.close(); }
  // 09
  { const {p,ctx}=await L.buka(b,'jejak-aljabar.html');
    await p.click('#btnKePeta'); await p.waitForTimeout(400);
    await p.click('#btnDemo'); await p.waitForTimeout(200); await p.click('#btnBaca'); await p.waitForTimeout(500);
    const y=await p.evaluate(()=>{const h=[...document.querySelectorAll('#kelasOut *')].find(e=>/^Berapa siswa/.test(e.textContent.trim())&&e.children.length<3); return h.getBoundingClientRect().top+scrollY;});
    await p.evaluate(y=>scrollTo(0,y-115),y); await bersih(p);
    await p.screenshot({path:L.OUT+'09-panel-guru-peta.png'}); await ctx.close(); }
  await b.close(); })();
