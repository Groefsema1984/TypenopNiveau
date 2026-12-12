// Typen op Niveau © 2026 Op Niveau. Browsertest frustratie-noodrem (platformadvies 12-12, V5): twee keer achter elkaar een
// les niet gehaald, dan eerst iets wat het kind al kan (vorige gehaalde les of lastige toetsen). Niets wordt geblokkeerd.
// Gebruik: node tests/noodrem.test.js (start zelf een webserver)
const {chromium}=require('playwright'); const {spawn}=require('child_process'); const path=require('path');
const URL='http://127.0.0.1:8790/index.html';
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
(async()=>{
  const srv=spawn('python3',['-m','http.server','8790','--bind','127.0.0.1'],{cwd:path.join(__dirname,'..'),stdio:'ignore'}); await new Promise(r=>setTimeout(r,800));
  const b=await chromium.launch(); const c=await b.newContext();
  await c.route(/supabase|google|unsplash|op-niveau\.nl/,r=>r.abort());
  const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL); await p.waitForTimeout(1200);
  const r=await p.evaluate(()=>{
    S.master=true; const l0=LESSEN[0], l1=LESSEN[1], l2=LESSEN[2]; S.les={}; S.les[l0.id]={ok:true,st:2,apm:80,nk:96,n:1}; S.les[l1.id]={ok:true,st:1,apm:60,nk:92,n:1};
    const mis={apm:5,nk:60,lastig:['f'],tekens:50};
    lesEinde(l2.id,mis); const na1=!!document.getElementById('noodrem');
    lesEinde(l2.id,mis); const k=document.getElementById('noodrem'); const tekst=k?k.textContent:''; const nog=!!document.getElementById('nog');
    if(k) k.click(); const naar=document.getElementById('app').textContent;
    lesEinde(l2.id,mis); const na3=!!document.getElementById('noodrem');
    // geen gehaalde les ervoor: lastige toetsen
    S.les={}; lesEinde(l0.id,mis); lesEinde(l0.id,mis); const k2=document.getElementById('noodrem');
    // gehaald zet de teller terug
    window.TYPEN_SLOT=true; S.master=false; S.les={}; lesEinde(l0.id,mis); lesEinde(l0.id,mis); const gratis=!document.getElementById('noodrem'); window.TYPEN_SLOT=false; S.master=true;
    S.les={}; lesEinde(l2.id,mis); const goed={apm:400,nk:100,lastig:[],tekens:200}; lesEinde(l2.id,goed); const mr=S.les[l2.id].mr;
    return {gratis,na1,tekst,nog,naar,na3,k2:k2?k2.textContent:'',mr,l1nr:l1.i+1,l1naam:l1.naam};
  });
  ok(!r.na1,'na 1 keer niet gehaald nog geen noodrem');
  ok(new RegExp('Eerst les '+r.l1nr).test(r.tekst)&&r.nog,'na 2 keer: eerst de vorige gehaalde les, "Les opnieuw" blijft');
  ok(r.naar.includes('Les '+r.l1nr)||r.naar.includes(r.l1naam),'knop opent de vorige les ('+r.naar.slice(0,80)+')');
  ok(!r.na3,'teller begint daarna opnieuw');
  ok(/lastige toetsen/.test(r.k2),'zonder gehaalde les ervoor: lastige toetsen oefenen');
  ok(r.gratis,'proefles zonder account: geen knop naar een betaald scherm');
  ok(!r.mr,'les gehaald: teller terug op 0');
  ok(!errs.length,'geen JavaScript-fouten '+errs.join(' | '));
  await b.close(); srv.kill(); console.log(fouten?`\n${fouten} noodremtest(s) mislukt`:'\nNoodrem werkt'); process.exit(fouten?1:0);
})();
