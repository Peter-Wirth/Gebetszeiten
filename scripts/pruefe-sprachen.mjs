// Prüft, ob jeder deutsche Text der App in allen Sprachen übersetzt ist.
// Aufruf: node scripts/pruefe-sprachen.mjs   (mit --liste: alle deutschen Texte als JSON ausgeben)
import fs from 'node:fs';
import vm from 'node:vm';
const lies=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const texte=new Set(),dazu=x=>{x=x.trim();if(/\p{L}{2}|^[NOSW]$/u.test(x))texte.add(x)};
const html=lies('index.html');
// Texte im Code: T('…') und die Versionsliste
for(const q of [html,lies('lernen.js'),lies('teilwaschung.js')])for(const m of q.matchAll(/\bT\('((?:[^'\\]|\\.)*)'/g))dazu(m[1]);
// Sätze im Code, die nicht in T('…') stehen
const offen=[lies('lernen.js'),lies('teilwaschung.js')].flatMap(q=>[...q.matchAll(/(?<!\bT\(|\bum:)(?<=[+:,(?=[{\s])'( ?[A-ZÄÖÜ][^'\n]* [^'\n]*[.:])'/g)].map(m=>m[1]));
const versionen=vm.runInNewContext(html.match(/const VERSIONEN=(\[[\s\S]*?\]);\n\$/)[1]);
versionen.forEach(v=>v.neu.forEach(dazu));
// Feste Texte der Seite
const seite=html.slice(html.indexOf('<body>')).replace(/<(script|style)[\s\S]*?<\/\1>/g,'');
dazu(html.match(/<title>(.*?)</)[1]);
seite.split(/<[^>]*>/).forEach(dazu);
for(const m of seite.matchAll(/aria-label="([^"]*)"/g))dazu(m[1]);
// Suren und Formeln
const w={};vm.runInNewContext(lies('lernen-daten.js'),{window:w});
for(const s of Object.values(w.LERNEN_DATEN.suren))dazu(s.name);
const ohneBedeutung=new Set(texte);
for(const s of Object.values(w.LERNEN_DATEN.suren)){dazu(s.de);s.v.forEach(v=>dazu(v[2]))}
for(const f of Object.values(w.LERNEN_DATEN.formeln))dazu(f.de);
const umschriften=[...Object.values(w.LERNEN_DATEN.suren).flatMap(s=>s.v.map(v=>v[1])),...Object.values(w.LERNEN_DATEN.formeln).map(f=>f.um),lies('teilwaschung.js').match(/\bum:'([^']*)'/)[1]];
// Eigennamen und Adressen bleiben überall gleich
const GLEICH=/^(Hamburg|HAMBURG|Peter Wirth|Im Schönenfelde 36|21109 Hamburg|Deutsch|OpenDua|Wikimedia Commons|archive\.org|ivwp\.de|CC BY(-SA)? 4\.0|\S+@pm-wirth\.de|Sprache \(Language\))$/;
const alle=[...texte].filter(t=>!GLEICH.test(t));
if(process.argv.includes('--liste')){console.log(JSON.stringify(alle,null,1));process.exit()}
let fehler=offen.length;
offen.forEach(t=>console.log('ohne T(…): '+t));
const platz=t=>(t.match(/\{\w+\}/g)||[]).sort().join();
for(const c of ['en','fr','tr','ar']){
  let d;vm.runInNewContext(lies('sprachen/'+c+'.js'),{T:{laden:x=>d=x}});
  // Die Bedeutung der Gebetstexte wird auf Arabisch nicht angezeigt
  const fehlt=alle.filter(t=>(c!=='ar'||ohneBedeutung.has(t))&&!Object.hasOwn(d.texte,t)),alt=Object.keys(d.texte).filter(t=>!texte.has(t));
  // Im Arabischen und Türkischen dürfen Platzhalter entfallen, unbekannte sind immer ein Fehler
  const falsch=alle.filter(t=>d.texte[t]!=null&&(c==='ar'||c==='tr'?(d.texte[t].match(/\{\w+\}/g)||[]).some(p=>!t.includes(p)):platz(t)!==platz(d.texte[t])));
  if(c==='tr')fehlt.push(...umschriften.filter(u=>d.umschrift(u)===u));
  fehler+=fehlt.length+alt.length+falsch.length;
  console.log(`${c}: ${Object.keys(d.texte).length} Texte, ${fehlt.length} fehlen, ${alt.length} überflüssig, ${falsch.length} mit falschen Platzhaltern`);
  for(const [n,l] of [['fehlt',fehlt],['überflüssig',alt],['Platzhalter',falsch]])l.forEach(t=>console.log(`  ${n}: ${t}`));
}
process.exit(fehler?1:0);
