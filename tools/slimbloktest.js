// Slimme Start-blok van 10 minuten (Sander 25-12), ook in Typen: na een rondje herhalen of slim oefenen met tijd over
// komt één knop Verder oefenen (na herhalen: slim oefenen op je lastige toetsen), geen andere knoppen en Enter doet hetzelfde.
// Is de tijd om, dan één knop naar deel 2 (verder=1) of terug naar het startscherm met slimklaar=1 (weekvinkje).
// Zonder Slimme Start verandert er niets. Draai: node tools/slimbloktest.js (start zelf een server op poort 8798)
const {chromium}=require('playwright'); const {spawn}=require('child_process'); const path=require('path');
const POORT=process.env.POORT||8798, URL=`http://127.0.0.1:${POORT}/index.html?schil=1&slim=10&deel=herhaal&volgend=Rekenen`;
let fouten=0; const ok=(c,t)=>{ console.log((c?'✓ ':'✗ ')+t); if(!c) fouten++ };
(async()=>{
  const srv=spawn('python3',['-m','http.server',String(POORT),'--bind','127.0.0.1'],{cwd:path.join(__dirname,'..'),stdio:'ignore'}); await new Promise(r=>setTimeout(r,800));
  const b=await chromium.launch(); const c=await b.newContext({viewport:{width:1024,height:768}});
  await c.route(u=>!u.href.startsWith(`http://127.0.0.1:${POORT}`),r=>r.abort());
  await c.addInitScript(()=>{ if(!localStorage.getItem('typenopniveau-v1')) localStorage.setItem('typenopniveau-v1',JSON.stringify({v:1,gestart:true,naam:'Test',gezin:{code:'TEST'}})); });
  const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL); await p.waitForTimeout(900);
  // ingelogd kind; het typen zelf slaan we over: elk rondje is meteen klaar
  await p.evaluate(()=>{ Object.assign(S,{gestart:true,naam:'Test',gezin:{code:'TEST'}}); sessionStorage.removeItem('opn-slim-start');
    const orig=typSessie; window.RONDES=[]; typSessie=(el,t,o)=>{ RONDES.push(SCHERM); orig(el,t,o); setTimeout(()=>o.klaar({apm:90,nk:96,tekens:120,fouten:{},lastig:[]}),30); }; });
  const ronde=async(s)=>{ await p.evaluate(x=>go(x),s); await p.waitForTimeout(250);
    return p.evaluate(()=>{ const k=document.getElementById('opnSlimVerder'), a=k&&k.querySelector('a');
      return { knop:!!k, tekst:k?k.textContent:'', href:a?a.getAttribute('href'):'', anders:[...document.querySelectorAll('#typ .tussen button,#typ .tussen a')].filter(x=>x.offsetParent&&!(k&&k.contains(x))).length }; }); };
  let r=await ronde('herhaal');
  ok(r.knop&&/Verder oefenen/.test(r.tekst)&&/lastige toetsen/.test(r.tekst),'herhalingsronde klaar, tijd over: knop "Verder oefenen"');
  ok(r.anders===0,'tijdens het blok geen andere knoppen onder de tussenstand');
  ok(await p.evaluate(()=>{ const b=[...document.querySelectorAll('#opnSlimVerder button')].find(x=>x.textContent==='Stoppen'); return !!b&&!!b.offsetParent }),'kleine knop Stoppen staat erbij');
  const n0=await p.evaluate(()=>RONDES.length); await p.keyboard.press('Enter'); await p.keyboard.press(' '); await p.waitForTimeout(100);
  ok(await p.evaluate(n=>RONDES.length===n&&!!document.getElementById('opnSlimVerder'),n0),'Enter of spatie vlak na de laatste letter: nog geen nieuw rondje (600 ms)');
  await p.waitForTimeout(600); await p.keyboard.press('Enter'); await p.waitForTimeout(250);
  ok(await p.evaluate(()=>RONDES[RONDES.length-1]==='oefen'),'Enter of de knop: verder met slim oefenen (niet nog een herhalingsronde)');
  // na het venster 'Nieuwe ster' werkt Enter nog steeds (keuring 16)
  await p.evaluate(()=>{ const f=document.createElement('div'); f.className='feest'; f.innerHTML='<div class=kaart><button id=fv>Verder</button></div>'; document.body.appendChild(f); document.getElementById('fv').onclick=()=>f.remove(); document.getElementById('fv').focus(); });
  await p.waitForTimeout(700); const n1=await p.evaluate(()=>RONDES.length);
  await p.keyboard.press('Enter'); await p.waitForTimeout(150);
  ok(await p.evaluate(n=>!document.querySelector('.feest')&&RONDES.length===n,n1),'Enter in het sterrenvenster sluit alleen het venster');
  await p.evaluate(()=>document.activeElement&&document.activeElement.blur()); await p.keyboard.press('Enter'); await p.waitForTimeout(250);
  ok(await p.evaluate(n=>RONDES.length===n+1,n1),'daarna start Enter het volgende rondje, ook zonder focus op de knop');
  // weinig tijd over: kortere tekst (keuring 16: een deel duurde 14 min bij 30 apm)
  ok(await p.evaluate(()=>{ sessionStorage.setItem('opn-slim-tot',String(Date.now()+120000)); const kort=opnSlimTekens(140); sessionStorage.setItem('opn-slim-tot',String(Date.now()+600000)); const lang=opnSlimTekens(140);
    S.apmDag={a:120}; const snel=opnSlimTekens(140); S.apmDag={}; sessionStorage.removeItem('opn-slim-tot'); const los=opnSlimTekens(140); sessionStorage.setItem('opn-slim-tot',String(Date.now()+600000));
    return kort===60&&lang===140&&snel===140&&los===140 }),'nog 2 minuten bij 30 apm: tekst van 60 tekens; met tijd genoeg of buiten de Slimme Start 140');
  r=await p.evaluate(()=>{ const k=document.getElementById('opnSlimVerder'); return { knop:!!k, tekst:k?k.textContent:'' }; });
  ok(r.knop&&/Goed bezig/.test(r.tekst),'daarna gaat het gewoon door tot de tijd om is');
  ok(await p.evaluate(()=>{ sessionStorage.setItem('opn-slim-tot',String(Date.now()+30000)); document.getElementById('opnSlimVerder').remove(); opnSlimNaTyp(false); return /Nog even/.test(document.getElementById('opnSlimVerder').textContent) }),'onder een minuut: "Nog even" in plaats van "Nog 1 min"');
  await p.waitForTimeout(650);   /* de knop wacht 600 ms na het rondje */
  ok(await p.evaluate(()=>{ sessionStorage.setItem('opn-slim-tot',String(Date.now()-1)); const n=RONDES.length; document.querySelector('#opnSlimVerder button').click(); const k=document.getElementById('opnSlimVerder'); return RONDES.length===n&&!!k&&!!k.querySelector('a') }),'Verder oefenen na de tijd: geen nieuw rondje, maar de knop naar deel 2');
  await p.evaluate(()=>sessionStorage.setItem('opn-slim-tot',String(Date.now()-1000)));
  r=await ronde('oefen');
  ok(r.knop&&/deel 2: Rekenen/.test(r.tekst)&&/verder=1/.test(r.href),'tijd om: grote knop door naar deel 2');
  await p.evaluate(()=>sessionStorage.removeItem('opn-slim-volgend'));
  r=await ronde('oefen');
  ok(r.knop&&/klaar/.test(r.tekst)&&/slimklaar=1/.test(r.href)&&!/verder=1/.test(r.href),'laatste deel klaar: terug met slimklaar=1 (weekvinkje)');
  await p.evaluate(()=>['opn-slim-tot','opn-slim-deel','opn-slim-volgend'].forEach(k=>sessionStorage.removeItem(k)));
  r=await ronde('herhaal');
  ok(!r.knop&&r.anders>0,'zonder Slimme Start: tussenstand zoals altijd');
  ok(!errs.length,'geen scriptfouten'+(errs.length?': '+errs.slice(0,2).join(' | '):''));
  await b.close(); srv.kill(); console.log(fouten?fouten+' fout(en)':'Slimme Start-blok: doorgaan tot de tijd om is'); process.exit(fouten?1:0);
})();
