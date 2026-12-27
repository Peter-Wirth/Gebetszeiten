// Mehrsprachigkeit. Deutsch ist die Vorlage: Der deutsche Text ist zugleich der Schlüssel.
// T('Text mit {platz}',{platz:1}) liefert die Übersetzung aus sprachen/<code>.js, sonst den deutschen Text.
// Die Sprache steht vor allen anderen Skripten fest, ein Wechsel lädt die Seite neu.
// Fehlende Übersetzungen findet: node scripts/pruefe-sprachen.mjs
{
const KEY='gebetszeiten-sprache-v1';
const LISTE={de:'Deutsch',en:'English',fr:'Français',tr:'Türkçe',ar:'العربية'};
const LOCALE={de:'de-DE',en:'en-GB',fr:'fr-FR',tr:'tr-TR',ar:'ar-EG-u-nu-latn'}; // lateinische Ziffern, passend zur LED-Uhr
let code=null;
try{code=JSON.parse(localStorage.getItem(KEY))}catch(e){}
// Ohne eigene Wahl gilt die erste unterstützte Gerätesprache, sonst Deutsch
if(!Object.hasOwn(LISTE,code??''))code=(navigator.languages||[navigator.language||'']).map(l=>l.slice(0,2).toLowerCase()).find(l=>Object.hasOwn(LISTE,l))||'de';
let texte={},umschrift=x=>x;
const T=window.T=(de,werte)=>{
  const s=de.trim(),u=Object.hasOwn(texte,s)?de.replace(s,()=>texte[s]):de;
  return werte?u.replace(/\{(\w+)\}/g,(m,k)=>k in werte?(T.code==='ar'?'\u2068'+werte[k]+'\u2069':werte[k]):m):u; // Isolierzeichen: lateinische Namen und Zahlen stören die Schreibrichtung nicht
};
T.code='de';T.wahl=code;T.locale=LOCALE.de;T.liste=LISTE;
T.um=x=>umschrift(x);
// Gebetsname mitten im Satz: „Dawn prayer“ wird zu „dawn prayer“
T.klein=x=>T.code==='de'?x:x.charAt(0).toLocaleLowerCase(T.code)+x.slice(1);
T.setze=c=>{try{localStorage.setItem(KEY,JSON.stringify(c));sessionStorage.setItem('gebetszeiten-sprachwechsel','1')}catch(e){}location.reload()};
// Wird von sprachen/<code>.js aufgerufen. Lädt die Datei nicht (offline), bleibt alles deutsch.
T.laden=d=>{texte=d.texte;umschrift=d.umschrift||umschrift;T.code=code;T.locale=LOCALE[code];
  document.documentElement.lang=code;document.documentElement.dir=code==='ar'?'rtl':'ltr'};
// Feste Texte der Seite übersetzen
T.seite=()=>{
  if(T.code==='de')return;
  document.title=T(document.title);
  const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,n=>/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT);
  while(w.nextNode())w.currentNode.data=T(w.currentNode.data);
  document.querySelectorAll('[aria-label]').forEach(e=>e.setAttribute('aria-label',T(e.getAttribute('aria-label'))));
  document.querySelectorAll('a[href$="/deed.de"]').forEach(a=>a.href=a.href.replace(/de$/,T.code));
};
if(code!=='de')document.write('<script src="sprachen/'+code+'.js"><\/script>');
}
