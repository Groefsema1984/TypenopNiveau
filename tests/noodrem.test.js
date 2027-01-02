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
    lesEinde(l2.id,mis); const na3=!!document.getElementById('noodrem'); const td3=document.getElementById('app').textContent;
    // kwaliteitsronde 28-12: tussendoel vanaf de derde poging; tussendoel gehaald is geen les gehaald
    const d=l2.doel; lesEinde(l2.id,{apm:Math.round(d*0.8),nk:95,lastig:[],tekens:100}); const td4=document.getElementById('app').textContent, okNa4=!!S.les[l2.id].ok;
    // "Bijna!" alleen bij minstens 90% van het doel
    S.les={}; S.les[l0.id]={ok:true,st:2,apm:80,nk:96,n:1}; lesEinde(l2.id,{apm:Math.round(d*0.7),nk:95,lastig:[],tekens:100}); const h70=document.querySelector('h1').textContent;
    S.les={}; lesEinde(l2.id,{apm:Math.round(d*0.95),nk:95,lastig:[],tekens:100}); const h95=document.querySelector('h1').textContent;
    // geen gehaalde les ervoor: lastige toetsen
    S.les={}; lesEinde(l0.id,mis); lesEinde(l0.id,mis); const k2=document.getElementById('noodrem');
    // gehaald zet de teller terug
    window.TYPEN_SLOT=true; S.master=false; S.les={}; lesEinde(l0.id,mis); lesEinde(l0.id,mis); const gratis=!document.getElementById('noodrem'); window.TYPEN_SLOT=false; S.master=true;
    S.les={}; lesEinde(l2.id,mis); const goed={apm:400,nk:100,lastig:[],tekens:200}; lesEinde(l2.id,goed); const mr=S.les[l2.id].mr;
    // kwaliteitsronde 28-12: plan voor de volgende dag en route naar diploma C
    S.fb={d:'2000-01-01',k:['f','j']}; const plan=planHtml(); S.fb={d:vandaag(),k:['f']}; const planVandaag=planHtml(); delete S.fb;
    S.fb={'2000-01-01':['f','j']}; lesEinde(l2.id,{apm:5,nk:60,lastig:['q','w'],tekens:50}); const fb=S.fb[vandaag()].join()==='q,w'&&planToetsen().join()==='f,j';
    planGedaan(['f','j']); const fbNa=planToetsen().length===0&&S.fb[vandaag()].length===2; delete S.fb;
    const dc=DIPLOMAS.find(x=>x.id==='C'); const wasD=S.diplomas, wasT=S.tests; S.diplomas={A:{t:1,apm:80,nk:95},B:{t:1,apm:125,nk:95}}; S.les[dc.na]={ok:true,st:1,apm:110,nk:95,n:1}; S.tests=[{apm:131,nk:95}]; const wegC=opWegNaar(); S.diplomas=wasD; S.tests=wasT;
    // instaptoets opnieuw (Sander 28-12): met een account één keer per maand, meteen weer als het niveau omhoog ging, ouder kan eerder toestaan
    const wasG=S.gezin, wasI=S.instap, wasM=S.master; S.master=false; S.gezin={id:'x'};
    S.instap={t:Date.now(),nv:2,omhoog:false}; const im1=instapMag().mag;
    S.instap={t:Date.now(),nv:2,omhoog:true}; const im2=instapMag().mag;
    S.instap={t:Date.now()-31*864e5,nv:2}; const im3=instapMag().mag;
    S.instap={t:Date.now()-1000,nv:2}; S.instapVrij=Date.now(); const im4=instapMag().mag; delete S.instapVrij;
    S.gezin=null; S.instap={t:Date.now(),nv:2}; const im5=instapMag().mag;
    S.gezin={id:'x'}; S.instap={t:Date.now(),nv:2}; const kaart=instapOpnieuwHtml();
    S.nt={1:{ok:true},2:{ok:true}}; S.instap={t:Date.now()-31*864e5,nv:2}; instapUitslag(1); const gelijk=document.querySelector('h1').textContent==='Je niveau blijft gelijk'&&S.instap.nv===2&&S.nt[2].ok&&!S.instap.omhoog;
    instapUitslag(4); document.getElementById('inNeem').click(); const hoger=S.instap.nv===4&&S.instap.omhoog===true&&ntGehaald(4);
    S.gezin=wasG; S.instap=wasI; S.master=wasM;
    // kijkvraag na het filmpje (29-12)
    const fm={id:'tytest',titel:'Test',vragen:['Waar liggen je duimen als je typt?|Op de spatiebalk|Op de f en de j|Naast het toetsenbord|34|Je duimen liggen op de spatiebalk.','kapot']};
    const wasF=FILMS; FILMS={lijst:[fm],perLes:{[l0.id]:fm},perId:{tytest:fm}}; fm.lessen=[l0.id];
    const hd=document.createElement('div'); hd.className='filmbeeld'; hd.innerHTML=filmVideo(fm); document.body.appendChild(hd);
    hd.querySelector('video').dispatchEvent(new Event('ended')); const kv=hd.querySelector('.kijkvraag'); const kvTekst=kv?kv.textContent:'';
    let kvTerug=''; if(kv){ const fout=[...kv.querySelectorAll('.kvoptie')].find(b=>!/spatiebalk/.test(b.textContent)); fout.click(); kvTerug=kv.textContent; }
    hd.querySelector('video').dispatchEvent(new Event('ended')); const kvEen=hd.querySelectorAll('.kijkvraag').length===1; hd.remove();
    localStorage.removeItem(FILM_SLEUTEL); const fh1=filmHulpHtml(l0.id), fh2=filmHulpHtml(l0.id);
    S.les={}; lesEinde(l0.id,{apm:5,nk:60,lastig:[],tekens:50}); const fhLes=!!document.querySelector('.filmhulp'); FILMS=wasF;
    return {kvTekst,kvTerug,kvEen,fh1,fh2,fhLes,gelijk,hoger,im1,im2,im3,im4,im5,kaart,fbNa,plan,planVandaag,fb,wegC,td3,td4,okNa4,h70,h95,gratis,na1,tekst,nog,naar,na3,k2:k2?k2.textContent:'',mr,l1nr:l1.i+1,l1naam:l1.naam};
  });
  ok(!r.na1,'na 1 keer niet gehaald nog geen noodrem');
  ok(new RegExp('Eerst les '+r.l1nr).test(r.tekst)&&r.nog,'na 2 keer: eerst de vorige gehaalde les, "Les opnieuw" blijft');
  ok(r.naar.includes('Les '+r.l1nr)||r.naar.includes(r.l1naam),'knop opent de vorige les ('+r.naar.slice(0,80)+')');
  ok(r.na3&&/een paar keer/.test(r.td3),'derde keer: weer "Even iets anders", niet "Bijna!"');
  ok(/Jouw tussendoel: 85% goed/.test(r.td3),'derde keer: een tussendoel');
  ok(/Tussendoel gehaald!/.test(r.td4)&&!r.okNa4,'tussendoel gehaald, de les zelf nog niet ('+r.td4.slice(0,120)+')');
  ok(r.h70==='Nog niet gehaald'&&r.h95==='Bijna!','"Bijna!" alleen bij minstens 90% van het doel ('+r.h70+' / '+r.h95+')');
  ok(/lastige toetsen/.test(r.k2),'zonder gehaalde les ervoor: lastige toetsen oefenen');
  ok(/Plan voor vandaag/.test(r.plan)&&r.planVandaag==='','plan voor vandaag alleen op een volgende dag');
  ok(r.fb,'lastige toetsen van de les gaan in de foutenbank, het plan van gisteren blijft staan');
  ok(r.fbNa,'na het oefenen verdwijnt het plan, de toetsen van vandaag blijven');
  ok(/Op weg naar (diploma|certificaat) C/.test(r.wegC)&&/tussendoel: <b>140<\/b>/.test(r.wegC),'route naar C met tussendoel 140 bij record 131');
  ok(!r.im1&&r.im2&&r.im3&&r.im4&&r.im5,'instaptoets opnieuw: 1x per maand, meteen na omhoog, ouder of zonder account altijd ('+[r.im1,r.im2,r.im3,r.im4,r.im5]+')');
  ok(/Kijkvraag/.test(r.kvTekst)&&/Waar liggen je duimen/.test(r.kvTekst),'kijkvraag na het filmpje');
  ok(/Het goede antwoord is: Op de spatiebalk/.test(r.kvTerug)&&/Kijk terug vanaf 0:34/.test(r.kvTerug),'fout: goed antwoord en terugkijken vanaf 0:34');
  ok(r.kvEen,'maar één kijkvraag per keer');
  ok(/Bekijk de uitleg nog eens/.test(r.fh1)&&r.fh2==='','filmpje als hulp hoogstens 1x per dag');
  ok(r.gelijk,'opnieuw zonder hoger niveau: niveau blijft gelijk, niets zakt');
  ok(r.hoger,'opnieuw met hoger niveau: niveau omhoog en meteen weer mogen');
  ok(/Dat kan weer vanaf/.test(r.kaart)&&!/instapOpnieuw"/.test(r.kaart),'kaart zegt wanneer het weer kan');
  ok(r.gratis,'proefles zonder account: geen knop naar een betaald scherm');
  ok(!r.mr,'les gehaald: teller terug op 0');
  // foutenanalyse ouderaccount (wens 13): één t:'fout' per oefening, met vaste woorden en zonder getypte tekst
  await p.evaluate(()=>{ S.gezin={id:'x'}; zetOutbox([]); go('home'); const d=document.createElement('div'); d.id='typtest'; document.getElementById('app').appendChild(d); typSessie(d,'fEf',{soort:'les',domein:'A'}); document.getElementById('vang').focus(); });
  for(const k of ['d','f','e','e','E','d','f']) await p.keyboard.type(k);
  await p.waitForTimeout(200);
  const fe=await p.evaluate(()=>{ const l=outbox(); S.gezin=null; return {fout:l.filter(e=>e.t==='fout'), item:l.filter(e=>e.t==='item').length}; });
  ok(fe.item===1&&fe.fout.length===1,'per oefening één fout-event naast het item ('+fe.fout.length+')');
  const e0=fe.fout[0]||{};
  ok(e0.domein==='A'&&['Middelste rij (thuisrij)','Hoofdletters'].includes(e0.type)&&e0.misc,'fout-event met domein, type en foutsoort ('+JSON.stringify(e0)+')');
  ok(!Object.keys(e0).some(k=>!['eid','tijd','t','domein','type','misc'].includes(k))&&!/fEf|"f"|"d"|"e"/.test(JSON.stringify(e0)),'geen getypte of voorgedane tekst in het event');
  // kwaliteitscontrole 1-1-2027: Enter sluit eerst de pauzemelding en start niet de volgende stap; instaptoets hervat na herladen
  { const r2=await p.evaluate(()=>{ S.master=true; go('home'); const d=document.createElement('div'); d.id='typ'; document.getElementById('app').appendChild(d);
      let verder=0; tussenstand({apm:80,nk:96},()=>verder++,()=>{}); PAUZE.gemeld=false; PAUZE.laatst=Date.now(); PAUZE.start=Date.now()-21*60000; pauzeCheck(0); return new Promise(res=>setTimeout(()=>{
        document.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'})); const open=!!document.querySelector('.feest.pauze'); res({verder,open}); },400)); });
    ok(r2.verder===0&&r2.open,'Enter bij de pauzemelding start niet de volgende stap'); }
  { await p.evaluate(()=>{ localStorage.setItem('typen-instapplek', JSON.stringify({k:2,gehaald:2,t:Date.now()})); S.instap=null; go('instap'); });
    ok(!!(await p.$('#inVerder')) && /stukje 3/.test(await p.textContent('#inVerder')),'instaptoets: verder bij het stukje waar je was');
    await p.click('#inVerder'); await p.waitForTimeout(200); ok(/stukje 3 van/.test(await p.textContent('#app')),'instaptoets hervat bij stukje 3'); await p.evaluate(()=>{ stopTyp(); localStorage.removeItem('typen-instapplek'); }); }
  // kwaliteitscontrole 1-1-2027: Terug of een menuknop in de gratis proefles (startscherm/app) geeft een uitweg, niet dezelfde les opnieuw
  { const c2=await b.newContext(); await c2.route(/supabase|google|unsplash|op-niveau\.nl/,r=>r.abort()); const q=await c2.newPage(); q.on('pageerror',e=>errs.push(e.message));
    await q.addInitScript(()=>{ window.GEZIN_URL=''; }); await q.goto(URL+'?schil=1&test=1'); await q.waitForTimeout(1000);
    const s1=await q.evaluate(()=>SCHERM); await q.click('[data-terug]'); await q.waitForTimeout(300);
    const t1=await q.textContent('#app'), h=await q.getAttribute('#opnStopJa','href');
    ok(s1==='les'&&/Wil je stoppen met de proefles\?/.test(t1)&&/op-niveau\.nl\/app\//.test(h||''),'Terug in de proefles vraagt of je wilt stoppen, met een knop naar alle vakken');
    await q.click('#opnStopNee'); await q.waitForTimeout(300); ok(await q.evaluate(()=>SCHERM==='les'&&!!document.querySelector('[data-terug]')),'Nee, ga verder: terug in de proefles');
    await c2.close(); }
  // voorleesopnames straks van stem.op-niveau.nl en stem2.op-niveau.nl (thread 20, Rekenen PR 372): die moeten in media-src staan
  const csp=await p.evaluate(()=>{ const m=document.querySelector('meta[http-equiv="Content-Security-Policy"]'); return ((m&&m.content||'').match(/media-src[^;]*/)||[''])[0]; });
  ok(/https:\/\/stem\.op-niveau\.nl/.test(csp)&&/https:\/\/stem2\.op-niveau\.nl/.test(csp),'media-src laat stem.op-niveau.nl en stem2.op-niveau.nl toe');
  // kwaliteitscontrole 2-1-2027: stopknop zichtbaar tijdens een les op een telefoon; luistermelding bij een woord te veel; jaartal; koppelen na de proefles
  { const c3=await b.newContext({viewport:{width:390,height:844}}); await c3.route(/supabase|google|unsplash|op-niveau\.nl/,r=>r.abort()); const q=await c3.newPage(); q.on('pageerror',e=>errs.push(e.message));
    await q.goto(URL+'?schil=0'); await q.waitForTimeout(800);
    await q.evaluate(()=>{ S.master=true; const id=LESSEN[4].id; lesStap(id, lesStappen(id), 0); }); await q.waitForTimeout(200);
    ok(await q.isVisible('#stop') && /Stoppen/.test(await q.textContent('#stop')),'tijdens een les staat "← Stoppen" in beeld op een telefoon');
    const m=await q.evaluate(()=>[luisterMelding(luisterVergelijk('Wij gaan naar het park.','Wij eh gaan naar het park.')), luisterMelding(luisterVergelijk('Wij gaan naar het park.','Wij gaan naar het prak.'))]);
    ok(/Alle woorden zijn goed\. Je typte alleen een woord te veel\./.test(m[0]) && !/Rood/.test(m[0]),'luistertypen: een woord te veel geeft geen "Rood" ('+m[0]+')');
    ok(/Rood/.test(m[1]),'luistertypen: een fout woord noemt nog "Rood"');
    ok((await q.textContent('#voetJaar')).trim()===String(new Date().getFullYear()),'voettekst met het jaartal van nu');
    await c3.close(); }
  { const c4=await b.newContext({userAgent:'Mozilla/5.0 OpNiveauApp'}); await c4.route(/supabase|google|unsplash|op-niveau\.nl/,r=>r.abort()); const q=await c4.newPage(); q.on('pageerror',e=>errs.push(e.message));
    await q.addInitScript(()=>{ window.GEZIN_URL=''; }); await q.goto(URL+'?test=1'); await q.waitForTimeout(800);
    await q.evaluate(()=>localStorage.setItem(opnTestSleutel(), JSON.stringify({t:Date.now(),apm:20,nk:90})));
    await q.goto(URL+'?test=1&koppelen=1'); await q.waitForTimeout(900);
    ok(await q.evaluate(()=>SCHERM)==='gezinKoppel','app: koppelen na een gedane proefles opent meteen het koppelscherm');
    await c4.close(); }
  ok(!errs.length,'geen JavaScript-fouten '+errs.join(' | '));
  await b.close(); srv.kill(); console.log(fouten?`\n${fouten} noodremtest(s) mislukt`:'\nNoodrem werkt'); process.exit(fouten?1:0);
})();
