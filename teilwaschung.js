// Teilwaschung (Wudu) je Rechtsschule: Schritte und eigene Zeichnungen für das Popup „Teilwaschung“ in „Gebete lernen“.
// Quellen:
// - Schafiitisch: Pflichten und Ungültigkeit nach „Die Zusammenfassung“ von Abdullah al-Harari (IVWP, 3. Auflage 2014), Kapitel 7, 8 und 11.
//   Sunnah-Teile: https://islamqa.org/shafii/qibla-shafii/33531/what-is-the-best-way-to-do-ablution-i-would-like-to-know-all-the-details/
//   und https://seekersguidance.org/answers/purity-shafii-fiqh/is-sequence-tartib-of-the-sunna-elements-of-ablution-necessary/
// - Alle anderen: al-Dschaziri, „al-Fiqh ala l-madhahib al-arba'a“, Band 1, https://shamela.ws/book/9849/53 (und 54, 56, 57, 60, 61, 63, 73, 74, 77)
// - Hanafitisch: https://islamqa.org/hanafi/muftionline/129942/fardh-and-sunnah-acts-of-wudhu/
//   und https://seekersguidance.org/answers/hanafi-fiqh/could-you-please-list-all-the-nullifiers-of-ablution-according-to-the-hanafi-school/
// - Malikitisch: https://www.islamandihsan.com/index.php/wudu-ablution
// - Hanbalitisch: https://hanbalidisciples.com/wudu
{
const HAUT='#c99a72',HAUTD='#a87c57',STOFF='#ece6d6',RAND='#a59c85',HAAR='#33291f',WASSER='#5cc3f2';

// ---- Bausteine der Zeichnungen (Personen ohne Gesichtszüge) ----
const nass=d=>`<path d="${d}" fill="${WASSER}" fill-opacity=".34" stroke="${WASSER}" stroke-width="1.5" stroke-dasharray="4 3"/>`;
const tropfen=(...p)=>p.map(([x,y])=>`<path d="M${x} ${y}c-3 5-5 7-5 10a5 5 0 0 0 10 0c0-3-2-5-5-10z" fill="${WASSER}"/>`).join('');
const pfeil=d=>`<path d="${d}" fill="none" stroke="var(--gold)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
const hahn=(x,y)=>`<path d="M${x-34} ${y}h26q14 0 14 14v6h-12v-4q0-4-5-4h-23z" fill="#8b929e" stroke="#5a606b"/><path d="M${x-24} ${y}v-8m-8 0h16" stroke="#8b929e" stroke-width="5" stroke-linecap="round"/>`;
const strahl=(x,y,h)=>`<path d="M${x} ${y}v${h}" stroke="${WASSER}" stroke-width="8" stroke-linecap="round" opacity=".75"/>`;
// Hand mit Handgelenk im Ursprung, Finger nach rechts, Daumen nach oben
function hand(x,y,w=0,g=1,spiegeln=false){
  const f=[[-9,28],[-3,32],[3,31],[9,26]].map(([fy,l])=>`M20 ${fy}H${l+19}`).join('')+'M10-9L22-21';
  return `<g transform="translate(${x} ${y}) rotate(${w}) scale(${g} ${spiegeln?-g:g})" stroke-linecap="round" stroke-linejoin="round"><path d="${f}" stroke="${HAUTD}" stroke-width="8.5" fill="none"/><rect x="-4" y="-13" width="32" height="26" rx="9" fill="${HAUT}" stroke="${HAUTD}"/><path d="${f}" stroke="${HAUT}" stroke-width="6.5" fill="none"/></g>`;
}
const arm=(d,b=18)=>`<path d="${d}" fill="none" stroke="${HAUTD}" stroke-width="${b+2}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${HAUT}" stroke-width="${b}" stroke-linecap="round" stroke-linejoin="round"/>`;
const aermel=(d,b=24)=>`<path d="${d}" fill="none" stroke="${RAND}" stroke-width="${b+2}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${STOFF}" stroke-width="${b}" stroke-linejoin="round"/>`;
// Kopf von der Seite, Blick nach rechts
const profil=`<path d="M22 140Q26 112 54 108L84 108Q104 114 106 140z" fill="${STOFF}" stroke="${RAND}"/><path d="M54 84V112Q68 120 82 110V94z" fill="${HAUT}"/>
<path d="M44 54C42 22 98 16 101 48L103 56 112 68 103 71 105 77 102 81 104 85C104 98 92 102 80 98 60 98 46 82 44 54z" fill="${HAUT}" stroke="${HAUTD}"/>
<path d="M66 72C68 86 76 88 90 86L104 86C105 101 92 106 80 102 70 98 62 86 66 72z" fill="${HAAR}"/>
<path d="M50 80C34 62 36 14 74 14 92 14 101 24 101 38 90 32 82 34 76 42L72 58 60 60z" fill="${HAAR}"/>`;
const ohr=`<path d="M58 60C56 50 72 48 72 60 72 68 66 68 65 75 60 78 58 70 58 60z" fill="${HAUT}" stroke="${HAUTD}" stroke-width="1.5"/><path d="M62 61q4-6 6 0-1 4-4 6" fill="none" stroke="${HAUTD}" stroke-width="1.5"/>`;

const BILDER={
  haende:()=>hahn(84,16)+strahl(84,40,34)+aermel('M0 118L22 106')+aermel('M160 118L138 106')+arm('M22 106L44 94')+arm('M138 106L116 94')+hand(116,94,-153,1,true)+hand(44,94,-27)+nass('M37 88L56 77 58 64 68 64 72 70 84 66 88 70 92 64 102 64 104 77 123 88 113 107 80 96 47 107z')+tropfen([74,108],[92,112],[84,122]),
  mund:()=>profil+ohr+arm('M166 134L147 109',16)+hand(147,109,-142,.95)+`<path d="M108 80Q116 92 130 82z" fill="${WASSER}"/>`+tropfen([112,96],[121,104]),
  nase:()=>profil+ohr+arm('M168 122L150 97',16)+hand(150,97,-142,.95)+`<path d="M113 67Q120 79 134 70z" fill="${WASSER}"/>`+tropfen([116,84],[126,92]),
  gesicht:()=>`<path d="M24 140Q30 114 62 110H98Q130 114 136 140z" fill="${STOFF}" stroke="${RAND}"/><path d="M66 92h28v20q-14 10-28 0z" fill="${HAUT}"/><ellipse cx="46" cy="62" rx="6" ry="10" fill="${HAUT}" stroke="${HAUTD}"/><ellipse cx="114" cy="62" rx="6" ry="10" fill="${HAUT}" stroke="${HAUTD}"/><path d="M46 56C42 4 118 4 114 56z" fill="${HAAR}"/><path d="M48 54Q52 30 80 30 108 30 112 54 112 104 80 106 48 104 48 54z" fill="${HAUT}" stroke="${HAUTD}"/><path d="M49 70Q54 82 66 78 80 72 94 78 106 82 111 70 110 106 80 108 50 106 49 70z" fill="${HAAR}"/>`+nass('M48 54Q52 30 80 30 108 30 112 54 112 106 80 108 48 106 48 54z')+arm('M4 134L22 102',16)+arm('M156 134L138 102',16)+hand(22,102,-62,.95,true)+hand(138,102,-118,.95)+tropfen([66,112],[80,116],[94,112]),
  arme:()=>aermel('M0 40L18 62',34)+arm('M14 56L38 88L96 74',24)+hand(98,73,-14,1.1)+nass('M22 84L36 72 50 74 92 62 104 56 116 44 126 46 126 54 146 49Q160 52 157 66L148 74 126 82 104 88 44 102Q32 102 22 84z')+hahn(88,8)+strahl(88,32,28)+tropfen([60,104],[82,100],[106,94])+pfeil('M142 104Q98 124 48 116m9-7-9 7 8 7'),
  kopf:()=>profil+ohr+nass('M50 80C34 62 36 14 74 14 92 14 101 24 101 38 90 32 82 34 76 42L72 58 60 60z')+arm('M150 78L122 42',16)+hand(122,42,-146,.95,true)+pfeil('M112 12Q70-10 34 30m1-12-1 12 12-2'),
  ohren:()=>`<g transform="translate(-52 -46) scale(1.9)">${profil}${ohr}</g>`+nass('M57 68C53 48 87 44 86 68 86 84 74 84 72 98 60 104 57 87 57 68z')+arm('M4 138L22 116',22)+`<path d="M34 104L52 88M34 100L46 62 68 66" fill="none" stroke="${HAUTD}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><rect x="10" y="90" width="34" height="34" rx="12" fill="${HAUT}" stroke="${HAUTD}" transform="rotate(-40 27 107)"/><path d="M34 104L52 88M34 100L46 62 68 66" fill="none" stroke="${HAUT}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>`,
  fuesse:()=>aermel('M50 0V26',46)+`<path d="M34 24H66L64 66Q68 82 92 88L128 98Q142 102 140 112 139 118 128 118H48Q32 118 33 100L38 72z" fill="${HAUT}" stroke="${HAUTD}"/><path d="M126 118q-8-8 2-14M116 118q-7-8 1-15" fill="none" stroke="${HAUTD}"/>`+nass('M36 62H64Q66 82 92 88L128 98Q142 102 140 112 139 118 128 118H48Q32 118 33 100z')+`<circle cx="52" cy="84" r="6" fill="${HAUT}" stroke="${HAUTD}" stroke-width="2"/>`+hahn(112,22)+strahl(112,46,40)+tropfen([90,121],[112,122],[134,121])+pfeil('M18 116V66m-7 9 7-9 7 9')
};

const PFLICHT=T('Pflicht'),SUNNAH=T('Sunnah');
const RECHTS_ARM=T('Zuerst den rechten, dann den linken Arm.'),RECHTS_FUSS=T('Zuerst den rechten, dann den linken Fuß.');
const GANZER_KOPF=T('Mit beiden Händen über den ganzen Kopf, von der Stirn bis zum Nacken und wieder nach vorn.');
const GESICHT=T('Wasche das ganze Gesicht: vom Haaransatz bis zum Kinn und von Ohr zu Ohr, mit Haut und Haar.');
const HAENDE_DAZU=T(' Auch die Hände gehören hier dazu, selbst wenn du sie schon am Anfang gewaschen hast.');
// Bausteine der Schritte; jede Rechtsschule überschreibt, was bei ihr anders ist
const S={
  haende:{art:SUNNAH,bild:'haende',titel:T('Bismillah und Hände'),alt:T('Beide Hände werden unter fließendem Wasser bis zu den Handgelenken gewaschen'),text:T('Sprich „Bismillahi r-rahmani r-rahim“ und wasche beide Hände dreimal bis zu den Handgelenken.')},
  mund:{art:SUNNAH,bild:'mund',titel:T('Mund ausspülen'),alt:T('Eine Hand führt Wasser zum Mund'),text:T('Nimm mit der Hand Wasser in den Mund, bewege es darin und spucke es aus. Dreimal.')},
  nase:{art:SUNNAH,bild:'nase',titel:T('Nase ausspülen'),alt:T('Eine Hand führt Wasser zur Nase'),text:T('Ziehe etwas Wasser in die Nase und schnaube es wieder aus. Dreimal. Beim Fasten nur vorsichtig.')},
  gesicht:{art:PFLICHT,bild:'gesicht',titel:T('Gesicht'),alt:T('Das Gesicht wird mit beiden Händen gewaschen, markiert vom Haaransatz bis zum Kinn und von Ohr zu Ohr'),text:GESICHT},
  arme:{art:PFLICHT,bild:'arme',titel:T('Hände und Arme'),alt:T('Ein Arm wird unter fließendem Wasser gewaschen, markiert von den Fingerspitzen bis über den Ellenbogen'),text:T('Wasche beide Arme von den Fingerspitzen bis einschließlich der Ellenbogen.')+HAENDE_DAZU,sunnah:RECHTS_ARM},
  kopf:{art:PFLICHT,bild:'kopf',titel:T('Über den Kopf streichen'),alt:T('Eine nasse Hand streicht von der Stirn nach hinten über den Kopf'),text:'',sunnah:GANZER_KOPF},
  ohren:{art:SUNNAH,bild:'ohren',titel:T('Ohren'),alt:T('Der Zeigefinger streicht im Ohr, der Daumen dahinter'),text:''},
  fuesse:{art:PFLICHT,bild:'fuesse',titel:T('Füße'),alt:T('Ein Fuß wird unter fließendem Wasser gewaschen, markiert von den Zehen bis über den Knöchel'),text:T('Wasche beide Füße einschließlich der Knöchel. Achte auf die Fersen und darauf, dass Wasser zwischen die Zehen kommt.'),sunnah:RECHTS_FUSS},
  schluss:{art:SUNNAH,titel:T('Zum Schluss'),text:T('Sprich in Richtung Qibla das Glaubensbekenntnis:'),
    ar:'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',um:'Aschhadu alla ilaha illa llahu wahdahu la scharika lah, wa aschhadu anna Muhammadan abduhu wa rasuluh.',de:T('Ich bezeuge, dass es keine Gottheit gibt außer Allah, Ihm allein, ohne Teilhaber, und ich bezeuge, dass Muhammad Sein Diener und Gesandter ist.')}};
const WASSER_REIN=T('Das Wasser ist rein und fließt über die Haut. Entferne vorher, was es abhält, zum Beispiel Nagellack.');
const AUSTRITT=T('Alles, was aus den Ausscheidungsorganen austritt. '),GHUSL=T('Bei Samen ist stattdessen die Großwaschung nötig.');
const DSCHAZIRI=T('„al-Fiqh ala l-madhahib al-arba’a“ von al-Dschaziri');

const SCHULEN={
  hanafi:{name:T('Hanafitische Rechtsschule.'),dreimal:T('Einmal waschen ist Pflicht, dreimal ist Sunnah.'),
    schritte:[
      {...S.haende,titel:T('Absicht, Bismillah und Hände'),text:T('Fasse im Herzen die Absicht zur Teilwaschung. Sprich „Bismillahi r-rahmani r-rahim“ und wasche beide Hände dreimal bis zu den Handgelenken.')},
      S.mund,S.nase,S.gesicht,S.arme,
      {...S.kopf,text:T('Streiche mit nasser Hand über den Kopf. Pflicht ist mindestens ein Viertel des Kopfes.')},
      {...S.ohren,text:T('Streiche einmal über die Ohren: der Zeigefinger innen, der Daumen hinten. Die Nässe vom Kopf genügt dafür. Sind die Hände trocken, nimm frisches Wasser.')},
      S.fuesse,S.schluss],
    wichtig:[T('Die Absicht, die Reihenfolge und das Waschen ohne lange Pause sind Sunnah. Halte sie ein, auch wenn die Teilwaschung ohne sie gültig ist.'),WASSER_REIN],
    hebtAuf:[AUSTRITT+GHUSL,T('Blut oder Eiter, die aus einer Wunde herausfließen.'),T('Erbrechen, das den Mund füllt.'),T('Bewusstlosigkeit, Trunkenheit und Schlaf, außer im Sitzen mit fest aufliegendem Gesäß.'),T('Lautes Lachen während des Gebets.')],
    nicht:T('Das Berühren des Geschlechtsteils oder einer Person des anderen Geschlechts hebt sie hanafitisch nicht auf.'),
    quelle:T('Nach {buch} und Auskünften von SeekersGuidance und islamqa.org.',{buch:DSCHAZIRI})},
  maliki:{name:T('Malikitische Rechtsschule.'),dreimal:T('Einmal waschen ist Pflicht, dreimal ist empfohlen.'),
    schritte:[
      {...S.haende,text:T('Sprich „Bismillahi r-rahmani r-rahim“, das ist empfohlen. Wasche beide Hände bis zu den Handgelenken, das ist Sunnah.')},
      {...S.mund,text:T('Nimm mit der Hand Wasser in den Mund, bewege es darin und spucke es aus.')},
      {...S.nase,text:T('Ziehe etwas Wasser in die Nase und schnaube es wieder aus. Beim Fasten nur vorsichtig.')},
      {...S.gesicht,titel:T('Absicht und Gesicht'),text:T('Fasse im Herzen die Absicht zur Teilwaschung, spätestens kurz bevor du das Gesicht wäschst. ')+GESICHT},
      {...S.arme,sunnah:'',empfohlen:RECHTS_ARM},
      {...S.kopf,text:T('Streiche mit nassen Händen über den ganzen Kopf, von der Stirn bis zum Nacken. Der ganze Kopf ist Pflicht.'),sunnah:T('Vom Nacken wieder nach vorn streichen.')},
      {...S.ohren,text:T('Streiche mit frischem Wasser über die Ohren: der Zeigefinger innen, der Daumen hinten.')},
      {...S.fuesse,sunnah:'',empfohlen:RECHTS_FUSS},{...S.schluss,art:T('Empfohlen')}],
    wichtig:[T('Reibe jeden Körperteil beim Waschen mit der Hand ab. Das ist Pflicht.'),T('Wasche ohne lange Pause, sodass der vorige Körperteil noch nicht trocken ist. Auch das ist Pflicht.'),T('Die Reihenfolge Gesicht, Arme, Kopf, Füße ist Sunnah.'),WASSER_REIN],
    hebtAuf:[AUSTRITT+GHUSL,T('Tiefer Schlaf, Bewusstlosigkeit und Trunkenheit.'),T('Einen anderen Menschen mit Lust berühren.'),T('Wenn ein Mann sein Glied mit der Hand direkt berührt.'),T('Zweifel, ob die Teilwaschung noch besteht.'),T('Abfall vom Islam.')],
    quelle:T('Nach {buch} und islamandihsan.com.',{buch:DSCHAZIRI})},
  schafii:{name:T('Schafiitische Rechtsschule.'),dreimal:T('Einmal waschen ist Pflicht, dreimal ist Sunnah.'),
    schritte:[S.haende,S.mund,S.nase,
      {...S.gesicht,titel:T('Absicht und Gesicht'),text:T('Fasse im Herzen die Absicht zur Teilwaschung, während das Wasser dein Gesicht berührt. ')+GESICHT+T(' Bei einem dichten Bart genügt beim Mann die Außenseite.')},
      S.arme,
      {...S.kopf,text:T('Streiche mit nasser Hand über den Kopf. Pflicht ist nur ein Teil davon, und sei es ein einziges Haar innerhalb der Kopfgrenzen.')},
      {...S.ohren,text:T('Streiche mit frischem Wasser über die Ohren: der Zeigefinger innen, der Daumen hinten. Dreimal.')},
      S.fuesse,S.schluss],
    wichtig:[T('Halte die Reihenfolge der Pflichtteile ein: Gesicht, Arme, Kopf, Füße. Auch sie ist Pflicht.'),WASSER_REIN],
    hebtAuf:[AUSTRITT+GHUSL,T('Geschlechtsteil oder After eines Menschen mit der Handinnenfläche direkt berühren.'),T('Hautkontakt mit einer Person des anderen Geschlechts, die nicht Mahram ist. Mahram sind Personen, die man nie heiraten darf.'),T('Bewusstlosigkeit und Schlaf, außer im Sitzen mit fest aufliegendem Gesäß.')],
    quelle:T('Pflichten nach „Die Zusammenfassung“ von Abdullah al-Harari, Kapitel 7, 8 und 11.'),
    quelleSunnah:T(' Sunnah-Teile nach schafiitischen Auskünften von SeekersGuidance und islamqa.org.')},
  hanbali:{name:T('Hanbalitische Rechtsschule.'),dreimal:T('Einmal waschen ist Pflicht, dreimal ist Sunnah.'),
    schritte:[
      {art:PFLICHT,titel:T('Absicht und Bismillah'),text:T('Fasse im Herzen die Absicht zur Teilwaschung und sprich „Bismillah“. Ohne Absicht ist die Teilwaschung ungültig. Hast du nur das „Bismillah“ vergessen und merkst es unterwegs, beginne von vorn. Merkst du es erst danach, ist die Teilwaschung gültig.')},
      {...S.haende,titel:T('Hände'),text:T('Wasche beide Hände dreimal bis zu den Handgelenken. Nach dem Nachtschlaf ist das Pflicht.')},
      {...S.mund,art:PFLICHT,text:T('Nimm mit der Hand Wasser in den Mund, bewege es darin und spucke es aus. Der Mund gehört zum Gesicht.'),sunnah:T('Dreimal.')},
      {...S.nase,art:PFLICHT,text:T('Ziehe etwas Wasser in die Nase und schnaube es wieder aus. Auch die Nase gehört zum Gesicht. Beim Fasten nur vorsichtig.'),sunnah:T('Dreimal.')},
      S.gesicht,S.arme,
      {...S.kopf,text:T('Streiche einmal mit nassen Händen über den ganzen Kopf, von der Stirn bis zum Nacken. Der ganze Kopf ist Pflicht.'),sunnah:T('Vom Nacken wieder nach vorn streichen.')},
      {...S.ohren,art:PFLICHT,text:T('Streiche einmal über die Ohren: der Zeigefinger innen, der Daumen hinten. Die Ohren gehören zum Kopf.'),sunnah:T('Dafür frisches Wasser nehmen.')},
      S.fuesse,S.schluss],
    wichtig:[T('Halte die Reihenfolge ein: Gesicht mit Mund und Nase, Arme, Kopf mit Ohren, Füße. Sie ist Pflicht.'),T('Wasche ohne lange Pause. Auch das ist Pflicht.'),WASSER_REIN],
    hebtAuf:[AUSTRITT+GHUSL,T('Viel Blut oder Erbrochenes.'),T('Schlaf und Bewusstlosigkeit. Kurzes Einnicken im Sitzen oder Stehen zählt nicht.'),T('Geschlechtsteil oder After mit der Hand direkt berühren.'),T('Eine Person des anderen Geschlechts mit Lust direkt berühren.'),T('Kamelfleisch essen.'),T('Einen Verstorbenen waschen.'),T('Abfall vom Islam.')],
    quelle:T('Nach {buch} und hanbalidisciples.com.',{buch:DSCHAZIRI})}};

function schritt(s,i,nurPflicht){
  const zusatz=nurPflicht?'':(s.sunnah?`<p class="note">${T('Sunnah: {text}',{text:s.sunnah})}</p>`:'')+(s.empfohlen?`<p class="note">${T('Empfohlen: {text}',{text:s.empfohlen})}</p>`:'');
  return `<li class="twk">${s.bild?`<svg viewBox="0 0 164 140" role="img" aria-label="${s.alt}">${BILDER[s.bild]()}</svg>`:''}<div><h3>${i+1}. ${s.titel}</h3><span class="twart${s.art===PFLICHT?'':' sunnah'}">${s.art}</span><p>${s.text}</p>${zusatz}${s.ar?`<p class="ar" lang="ar" dir="rtl">${s.ar}</p>${T.code==='ar'?'':`<p>${T.um(s.um)}</p><p class="note">${s.de}</p>`}`:''}</div></li>`;
}
const punkte=l=>`<ul>${l.map(t=>`<li>${t}</li>`).join('')}</ul>`;
// nurPflicht: beim Lernziel Pflicht entfallen die Sunnah-Teile
function html(schule,nurPflicht){
  const r=SCHULEN[schule],liste=r.schritte.filter(s=>!nurPflicht||s.art===PFLICHT);
  return `<p>${nurPflicht?T('Gezeigt werden nur die Pflichtteile. '):''}${T('Blau markiert ist, wohin das Wasser kommt.')} ${r.dreimal}</p>
<ol class="twl">${liste.map((s,i)=>schritt(s,i,nurPflicht)).join('')}</ol>
<h3>${T('Darauf kommt es an')}</h3>${punkte(r.wichtig)}
<h3>${T('Was die Teilwaschung aufhebt')}</h3>${punkte(r.hebtAuf)}${r.nicht?`<p>${r.nicht}</p>`:''}
<p class="note">${r.name} ${r.quelle}${nurPflicht?'':r.quelleSunnah||''} ${T('Bei Fragen hilft dir der Imam deiner Moschee.')}</p>`;
}
window.Teilwaschung={html,SCHULEN};
}
