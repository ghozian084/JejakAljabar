const L=require('./lib.js');
(async()=>{ const b=await L.chromium.launch(); const {p}=await L.buka(b,'jejak-aljabar.html');
  await p.evaluate(() => { __g.S.letter = 'k'; __g.S.q11ok = true; __g.G.openAll = true; __sesi1.renderBeranda(); });
  await p.click('[data-sesi="1"]'); await p.waitForTimeout(400);
  await p.evaluate(()=>Sesi.kini().ke('q12')); await p.waitForTimeout(400);
  for(let i=0;i<5;i++){ const s=await p.evaluate(()=>[__g.S.nBox,__g.S.nLoose]);
    if(s[0]<3) await p.click('.sesi [data-adj="box:1"]'); else if(s[0]>3) await p.click('.sesi [data-adj="box:-1"]');
    if(s[1]>2) await p.click('.sesi [data-adj="loose:-1"]'); else if(s[1]<2) await p.click('.sesi [data-adj="loose:1"]'); }
  console.log(await p.evaluate(()=>[__g.S.nBox,__g.S.nLoose]));
  await p.fill('.sesi-input','3k + 2'); await p.focus('.sesi-input');
  await p.evaluate(()=>scrollTo(0,0)); await p.waitForTimeout(300);
  console.log(await p.evaluate(()=>document.body.scrollHeight));
  await p.screenshot({path:L.OUT+'02-m1-kotak-bandeng.png'});
  await b.close(); })();
