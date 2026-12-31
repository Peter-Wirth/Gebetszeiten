// „Gebete lernen“: ein virtueller Imam betet die fünf Pflichtgebete vor.
// Ablauf = Schritte je Gebetseinheit (Rak'a), abhängig von Rechtsschule und Lernziel.
{
const D=window.LERNEN_DATEN,F=D.formeln,$=id=>document.getElementById(id);
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

const GEBETE={
  fajr:{de:T('Morgengebet'),lat:T('Fajr'),rak:2,laut:true,suren:[93,94]},
  dhuhr:{de:T('Mittagsgebet'),lat:T('Dhuhr'),rak:4,laut:false,suren:[113,114]},
  asr:{de:T('Nachmittagsgebet'),lat:T('Asr'),rak:4,laut:false,suren:[103,108]},
  maghrib:{de:T('Abendgebet'),lat:T('Maghrib'),rak:3,laut:true,suren:[109,112]},
  isha:{de:T('Nachtgebet'),lat:T('Isha'),rak:4,laut:true,suren:[95,97]}};
const SUREN_ANFANG=[108,112];

// Unterschiede der Rechtsschulen (jeweils die verbreitete Ansicht)
const SCHULEN={
  hanafi:{de:T('Hanafitisch'),haende:'nabel',hoehe:'ohren',hebtRuku:false,hebtDritte:false,eroeffnung:'thana',
    tawwudh:'erste',basmala:'leise',amin:'leise',qunut:null,taschahhud:'taschahhudMasud',zwischen:null,salam:2,knieZuerst:true,
    haendeText:T('Die rechte Hand liegt auf der linken, unterhalb des Nabels.'),
    finger:T('Den rechten Zeigefinger bei „la ilaha“ heben und bei „illa llah“ senken.'),
    zwischenText:T('Kurz ruhig sitzen. Eine feste Formel ist hier nicht vorgeschrieben, „Rabbi ghfir li“ ist erlaubt.')},
  maliki:{de:T('Malikitisch'),haende:'seite',hoehe:'schultern',hebtRuku:false,hebtDritte:false,eroeffnung:null,
    tawwudh:null,basmala:null,amin:'leise',qunut:'vor',taschahhud:'taschahhudUmar',zwischen:null,salam:1,knieZuerst:false,
    haendeText:T('Die Arme hängen locker an den Seiten (Sadl).'),
    finger:T('Den rechten Zeigefinger ausstrecken und während des Taschahhud leicht hin und her bewegen.'),
    zwischenText:T('Kurz ruhig sitzen. Eine feste Formel ist hier nicht vorgeschrieben.')},
  schafii:{de:T('Schafiitisch'),haende:'brust',hoehe:'schultern',hebtRuku:true,hebtDritte:true,eroeffnung:'wadschahtu',
    tawwudh:'jede',basmala:'laut',amin:'laut',qunut:'nach',taschahhud:'taschahhudAbbas',zwischen:'ighfirLang',salam:2,knieZuerst:true,
    haendeText:T('Die rechte Hand liegt auf der linken, unter der Brust und über dem Nabel.'),
    finger:T('Den rechten Zeigefinger bei „illa llah“ heben und bis zum Ende oben lassen.'),zwischenText:T('Ruhig und aufrecht sitzen.')},
  hanbali:{de:T('Hanbalitisch'),haende:'nabel',hoehe:'schultern',hebtRuku:true,hebtDritte:false,eroeffnung:'thana',
    tawwudh:'erste',basmala:'leise',amin:'laut',qunut:null,taschahhud:'taschahhudMasud',zwischen:'ighfir',salam:2,knieZuerst:true,
    haendeText:T('Die rechte Hand liegt auf der linken, unterhalb des Nabels.'),
    finger:T('Mit dem rechten Zeigefinger zeigen, sooft „Allah“ gesagt wird.'),zwischenText:T('Ruhig und aufrecht sitzen.')}};
const ZIELE={anfaenger:T('Für Anfänger Sunnah'),auffrischen:T('Zum Auffrischen Sunnah'),anfaengerPflicht:T('Für Anfänger Pflicht'),auffrischenPflicht:T('Zum Auffrischen Pflicht')};
// Schafiitische Hinweise nach „Die Zusammenfassung“ von Abdullah al-Harari (IVWP, 3. Auflage 2014), Kapitel 7 bis 17
const LEISE_SCHAFII=T(' Leise heißt: so, dass du dich selbst hören könntest.');
const VERBINDEN_SCHAFII=T(' Verbinde beim Sprechen: „an la“ wird zu „alla“, „Muhammadan rasulu“ zu „Muhammadar-rasulu“.');
const SUDSCHUD_SCHAFII=T('Mindestens ein Teil der Stirn liegt unbedeckt und mit Gewicht auf dem Boden, dazu Knie, Handflächen und die Innenseiten der Zehen. Das Gesäß ist höher als der Kopf.');
// Was im Gebet bedeckt sein muss, je Rechtsschule
const BEDECKT={
  hanafi:T('Bedeckt sind bei der Frau der ganze Körper außer Gesicht, Händen und Füßen, beim Mann der Bereich unter dem Bauchnabel bis einschließlich der Knie.'),
  maliki:T('Bedeckt sind bei der Frau der ganze Körper außer Gesicht und Händen, beim Mann der Bereich zwischen Bauchnabel und Knie.'),
  schafii:T('Bedeckt sind bei der Frau der ganze Körper außer Gesicht und Händen, beim Mann der Bereich zwischen Bauchnabel und Knie.'),
  hanbali:T('Bedeckt sind bei der Frau der ganze Körper außer dem Gesicht, beim Mann der Bereich zwischen Bauchnabel und Knie.')};
const istAnfaenger=(z=opt.ziel)=>z.startsWith('anfaenger'),istPflicht=(z=opt.ziel)=>z.endsWith('Pflicht');

const SKEY='gebetszeiten-lernen-v1';
let opt=Object.assign({schule:'hanafi',ziel:'anfaenger',alles:false},store.get(SKEY,{}));
if(!SCHULEN[opt.schule])opt.schule='hanafi';
if(!ZIELE[opt.ziel])opt.ziel='anfaenger';

// ---- Ablauf ----
const absicht=(g,pflicht)=>{
  const w={gebet:T.klein(g.de),n:g.rak};
  return pflicht?T('Stelle dich aufrecht in Richtung Qibla. Fasse im Herzen die Absicht, das {gebet} mit {n} Gebetseinheiten als Pflichtgebet zu beten.',w)
    :T('Stelle dich aufrecht in Richtung Qibla. Fasse im Herzen die Absicht, das {gebet} mit {n} Gebetseinheiten zu beten.',w);
};
const fatiha=laut=>laut?T('Die Fatiha wird hier laut rezitiert.'):T('Die Fatiha wird hier leise rezitiert.');
// Schritt: {rak,titel,text,det:[Detailbilder],teile:[{f|sure,laut,mal,pose}]}
function ablauf(key,schule=opt.schule,ziel=opt.ziel){
  if(istPflicht(ziel))return ablaufPflicht(key,schule);
  const s=SCHULEN[schule];
  const g=GEBETE[key],out=[],steh='steh-'+s.haende,heb='heb-'+s.hoehe;
  const suren=ziel==='anfaenger'?SUREN_ANFANG:g.suren;
  const t=(f,pose,laut=false,mal=1)=>({f,pose,laut,mal});
  const add=(rak,titel,text,det,teile)=>out.push({rak,titel,text,det,teile});
  const schafii=schule==='schafii',leise=schafii?LEISE_SCHAFII:'';
  const hoehe=s.hoehe==='ohren'?T('bis zu den Ohrläppchen'):T('bis auf Schulterhöhe');
  add(1,T('Absicht (Niyya)'),absicht(g,schafii),[],[{pose:'steh-seite',ruhe:4}]);
  add(1,T('Eröffnung (Takbir)'),T('Hebe beide Hände {hoehe}, die Handflächen zeigen zur Qibla, und sprich den Takbir.',{hoehe})+' '+s.haendeText,[heb],[t('takbir',heb,true),{pose:steh,ruhe:1}]);
  const er=[];
  if(s.eroeffnung)er.push(t(s.eroeffnung,steh));
  if(s.tawwudh==='erste')er.push(t('tawwudh',steh));
  if(er.length)add(1,T('Eröffnungsgebet'),T('Leise sprechen. ')+s.haendeText+T(' Der Blick ruht auf der Stelle der Niederwerfung.'),[steh],er);
  for(let r=1;r<=g.rak;r++){
    const laut=g.laut&&r<=2,letzte=r===g.rak,b=[];
    if(r>1){
      const h=r===3&&s.hebtDritte;
      b.push(t('takbir',h?heb:steh,true));
    }
    if(s.tawwudh==='jede')b.push(t('tawwudh',steh));
    if(s.basmala)b.push(t('basmala',steh,laut&&s.basmala==='laut'));
    b.push({sure:1,pose:steh,laut},t('amin',steh,laut&&s.amin==='laut'));
    let auf='';
    if(r>1){
      auf=T('Mit dem Takbir aufstehen. ');
      if(r===3&&s.hebtDritte)auf=T('Mit dem Takbir aufstehen und dabei die Hände heben. ');
      if(r===3&&schule==='maliki')auf=T('Aufstehen und den Takbir erst sprechen, wenn du ganz aufrecht stehst. ');
      if(r!==3&&schule==='schafii')auf=T('Vor dem Aufstehen kurz sitzen, dann mit dem Takbir aufstehen. ');
    }
    add(r,T('Stehen: Al-Fatiha'),auf+(!s.basmala?T('Im Pflichtgebet wird die Basmala weggelassen. '):laut&&s.basmala==='laut'?T('Die Basmala wird laut gesprochen. '):T('Die Basmala wird leise gesprochen. '))+fatiha(laut)+(laut?'':leise)+(r>2?T(' Ab der dritten Einheit folgt keine weitere Sure.'):''),[r===3&&s.hebtDritte?heb:steh],b);
    if(r<=2){
      const n=suren[r-1],b2=[];
      if(s.basmala)b2.push(t('basmala',steh,laut&&s.basmala==='laut'));
      b2.push({sure:n,pose:steh,laut});
      add(r,T('Stehen: Sure {name}',{name:T(D.suren[n].name)}),T('Sure {n}, „{bedeutung}“.',{n,bedeutung:T(D.suren[n].de)})+T(' Du kannst auch eine andere Sure nehmen.'),[steh],b2);
    }
    if(key==='fajr'&&r===2&&s.qunut==='vor')add(r,T('Qunut'),T('Im Morgengebet vor der Verbeugung, leise und ohne die Hände zu heben.'),[steh],[t('qunutMaliki',steh)]);
    add(r,T('Verbeugung (Ruku)'),(s.hebtRuku?T('Mit dem Takbir verbeugen, davor die Hände heben.'):T('Mit dem Takbir verbeugen, ohne die Hände zu heben.'))+T(' Der Rücken ist gerade, die Hände umfassen die Knie.')+(schule==='maliki'||schule==='schafii'?T(' Auch mit dem Zusatz „wa bi hamdih“ gebräuchlich.'):''),
      s.hebtRuku?[heb]:[],[t('takbir',s.hebtRuku?heb:'ruku',true),t('ruku','ruku',false,3)]);
    add(r,T('Aufrichten'),(s.hebtRuku?T('Beim Aufrichten laut „Sami’a llahu liman hamidah“ und dabei die Hände heben, dann im Stehen leise das Lob.'):T('Beim Aufrichten laut „Sami’a llahu liman hamidah“, dann im Stehen leise das Lob.'))+T(' Die Arme hängen an den Seiten.'),s.hebtRuku?[heb]:[],
      [t('sami',s.hebtRuku?heb:'steh-seite',true),t('rabbana','steh-seite')]);
    if(key==='fajr'&&r===2&&s.qunut==='nach')add(r,T('Qunut'),T('Im Morgengebet nach dem Aufrichten in der zweiten Einheit, mit erhobenen Händen. Der Vorbeter spricht laut.'),['steh-bitte'],[t('qunutSchafii','steh-bitte',true)]);
    const sitzZw=schule==='maliki'?'tawarruk':'iftirasch';
    add(r,T('Erste Niederwerfung (Sudschud)'),(s.knieZuerst?T('Mit dem Takbir niederwerfen, zuerst die Knie, dann die Hände.'):T('Mit dem Takbir niederwerfen, zuerst die Hände, dann die Knie.'))+' '+(schafii?SUDSCHUD_SCHAFII+T(' Auch die Nase berührt den Boden, die Unterarme nicht.'):T('Stirn, Nase, Hände, Knie und Zehen berühren den Boden, die Unterarme nicht.')),[],[t('takbir','sudschud',true),t('sudschud','sudschud',false,3)]);
    add(r,T('Sitzen zwischen den Niederwerfungen'),s.zwischenText,[sitzZw],[t('takbir','sitz',true),s.zwischen?t(s.zwischen,'sitz',false,s.zwischen==='ighfir'?3:1):{pose:'sitz',ruhe:3}]);
    add(r,T('Zweite Niederwerfung (Sudschud)'),T('Wie die erste Niederwerfung.'),[],[t('takbir','sudschud',true),t('sudschud','sudschud',false,3)]);
    if(r===2&&!letzte)add(r,T('Erstes Sitzen (Taschahhud)'),s.finger+(schafii?VERBINDEN_SCHAFII+T(' Danach ein kurzer Segen auf den Propheten.'):T(' Danach gleich aufstehen.')),[sitzZw,'finger'],
      [t('takbir','sitz',true),t(s.taschahhud,'sitz-finger'),...(schule==='schafii'?[t('salawatKurz','sitz-finger')]:[])]);
    if(letzte){
      // Hanbalitisch: Tawarruk nur in Gebeten mit zwei Taschahhud
      const sitz=schule==='hanafi'||(schule==='hanbali'&&g.rak===2)?'iftirasch':'tawarruk';
      add(r,T('Letztes Sitzen (Taschahhud)'),s.finger+(schafii?VERBINDEN_SCHAFII+leise:''),[sitz,'finger'],[t('takbir','sitz',true),t(s.taschahhud,'sitz-finger')]);
      add(r,T('Segen auf den Propheten'),T('Leise im Sitzen sprechen.'),[sitz],[t('salawat','sitz-finger'),...(ziel==='auffrischen'?[t('zuflucht','sitz-finger')]:[])]);
      if(s.salam===1)add(r,T('Friedensgruß (Salam)'),T('Ein einziger Gruß nach vorn, dabei den Kopf leicht nach rechts wenden. Damit endet das Gebet.'),['salam-r'],[t('salamKurz','sitz-r',true)]);
      else add(r,T('Friedensgruß (Salam)'),T('Den Kopf nach rechts wenden und grüßen, dann nach links. Damit endet das Gebet.'),['salam-r','salam-l'],[t('salam','sitz-r',true),t('salam','sitz-l',true)]);
    }
  }
  return out;
}

// Nur die Pflichtbestandteile. Quellen: hanafitisch al-Dschaziri (al-Fiqh ala l-madhahib al-arba'a),
// malikitisch al-Achdari, schafiitisch Reliance of the Traveller, hanbalitisch Dalil at-Talib.
// Malikitisch: Wer mehrere betonte Sunnahs absichtlich weglässt, macht das Gebet ungültig
// (Ibn Ruschd). Darum gehören sie hier dazu und sind gekennzeichnet.
const FARD=T('Pflicht (Fard)'),WADSCHIB=T('Pflicht (Wadschib)'),BETONT=T('Betonte Sunnah, hier nötig');
function ablaufPflicht(key,schule){
  const g=GEBETE[key],s=SCHULEN[schule],out=[],seite='steh-seite',steh='steh-'+s.haende;
  const hanafi=schule==='hanafi',maliki=schule==='maliki',schafii=schule==='schafii',hanbali=schule==='hanbali';
  const t=(f,pose,laut=false)=>({f,pose,laut,mal:1}),still=pose=>({pose,ruhe:3});
  const add=(rak,titel,art,text,teile,det=[])=>out.push({rak,titel,art,text,det,teile});
  // Takbir beim Wechsel der Haltung: hanbalitisch Pflicht, malikitisch betonte Sunnah, sonst Sunnah
  const wechsel=hanbali||maliki,tk=pose=>wechsel?[t('takbir',pose,true)]:[];
  const ruhe=T('Bleibe einen Moment ruhig in dieser Haltung.');
  const lob=hanbali?T(' Das Lob einmal zu sprechen ist Pflicht.'):T(' Die Lobpreisung hier ist Sunnah.');
  add(1,T('Absicht (Niyya)'),hanafi||hanbali?T('Pflicht (Bedingung)'):FARD,absicht(g,schafii),[{pose:seite,ruhe:4}]);
  add(1,T('Eröffnung (Takbir)'),FARD,T('Sprich im Stehen den Takbir. Damit beginnt das Gebet. ')+(maliki?T('Das Heben der Hände ist Sunnah. '):T('Das Heben und Verschränken der Hände ist Sunnah. '))+s.haendeText,[t('takbir',seite,true),{pose:steh,ruhe:1}],[steh]);
  const sitzen=wechsel?T('Mit dem Takbir aufsetzen und den Taschahhud leise sprechen.'):T('Ohne Worte aufsetzen und den Taschahhud leise sprechen.');
  for(let r=1;r<=g.rak;r++){
    const laut=g.laut&&r<=2,letzte=r===g.rak;
    let auf='',b=[];
    if(r>1){
      auf=wechsel?T('Mit dem Takbir aufstehen. '):T('Ohne Worte aufstehen. ');b=tk(steh);
      if(r===3&&maliki)auf=T('Aufstehen und den Takbir erst sprechen, wenn du ganz aufrecht stehst. ');
    }
    if(hanafi&&r>2)add(r,T('Stehen'),FARD,auf+T('Ab der dritten Einheit ist die Fatiha hanafitisch Sunnah. Es genügt, dreimal leise „Subhana llah“ zu sprechen. Kannst du die Fatiha schon, sprich lieber sie.'),[...b,{...t('subhanallah',steh),mal:3}]);
    else{
      if(schafii)b.push(t('basmala',steh,laut));
      b.push({sure:1,pose:steh,laut});
      add(r,T('Stehen: Al-Fatiha'),hanafi?WADSCHIB:FARD,auf+(schafii?T('Die Basmala gehört zur Fatiha und ist Pflicht. '):'')+fatiha(laut)+(schafii&&!laut?LEISE_SCHAFII:''),b);
    }
    if(r<=2&&(hanafi||maliki)){
      const n=SUREN_ANFANG[r-1];
      add(r,T('Stehen: Sure {name}',{name:T(D.suren[n].name)}),hanafi?WADSCHIB:BETONT,T('Sure {n}, „{bedeutung}“.',{n,bedeutung:T(D.suren[n].de)})+T(' Du kannst auch eine andere kurze Sure nehmen.'),[{sure:n,pose:steh,laut}]);
    }
    add(r,T('Verbeugung (Ruku)'),FARD,(wechsel?T('Mit dem Takbir verbeugen, bis die Hände die Knie erreichen. '):T('Ohne Worte verbeugen, bis die Hände die Knie erreichen. '))+ruhe+lob,[...tk('ruku'),hanbali?t('ruku','ruku'):still('ruku')]);
    add(r,T('Aufrichten'),hanafi?WADSCHIB:FARD,T('Richte dich ganz auf und stehe einen Moment ruhig.')+(hanbali?T(' Beide Sätze sind Pflicht.'):maliki?T(' Der Satz beim Aufrichten ist betonte Sunnah.'):T(' Die Worte beim Aufrichten sind Sunnah.')),
      [...(wechsel?[t('sami',seite,true)]:[]),hanbali?t('rabbana',seite):still(seite)]);
    add(r,T('Erste Niederwerfung (Sudschud)'),FARD,(wechsel?T('Mit dem Takbir niederwerfen. '):T('Ohne Worte niederwerfen. '))+(schafii?SUDSCHUD_SCHAFII:T('Stirn, Nase, Hände, Knie und Zehen berühren den Boden.'))+' '+ruhe+lob,[...tk('sudschud'),hanbali?t('sudschud','sudschud'):still('sudschud')]);
    add(r,T('Sitzen zwischen den Niederwerfungen'),hanafi?WADSCHIB:FARD,(wechsel?T('Mit dem Takbir aufsetzen. '):T('Ohne Worte aufsetzen. '))+T('Sitze aufrecht und einen Moment ruhig.')+(hanbali?T(' Die Bitte um Vergebung einmal zu sprechen ist Pflicht.'):''),[...tk('sitz'),hanbali?t('ighfir','sitz'):still('sitz')]);
    add(r,T('Zweite Niederwerfung (Sudschud)'),FARD,T('Wie die erste Niederwerfung.'),[...tk('sudschud'),hanbali?t('sudschud','sudschud'):still('sudschud')]);
    // Schafiitisch ist das erste Sitzen Sunnah und entfällt
    if(r===2&&!letzte&&!schafii)add(r,T('Erstes Sitzen (Taschahhud)'),maliki?BETONT:WADSCHIB,sitzen+T(' Danach gleich aufstehen.'),[...tk('sitz'),t(s.taschahhud,'sitz')]);
    if(letzte){
      add(r,T('Letztes Sitzen (Taschahhud)'),maliki?BETONT:hanafi?T('Sitzen: Fard, Text: Wadschib'):FARD,sitzen+(maliki?T(' Das Sitzen für den Friedensgruß ist Pflicht.'):schafii?VERBINDEN_SCHAFII+LEISE_SCHAFII:''),[...tk('sitz'),t(s.taschahhud,'sitz')]);
      if(schafii||hanbali)add(r,T('Segen auf den Propheten'),FARD,T('Die kurze Form genügt. Der lange Segen ist Sunnah.'),[t('salawatKurz','sitz')]);
      const grusse=['salam-r','salam-l'];
      if(maliki)add(r,T('Friedensgruß (Salam)'),FARD,T('Malikitisch ein einziger Gruß nach vorn, dabei den Kopf leicht nach rechts wenden. Damit endet das Gebet.'),[t('salamKurz','sitz-r',true)],['salam-r']);
      else if(schafii)add(r,T('Friedensgruß (Salam)'),T('1. Gruß: Fard, 2. Gruß: Sunnah'),T('Zweimal grüßen, zuerst nach rechts, dann nach links. Pflicht ist nur der erste Gruß. Der zweite und das Wenden des Kopfes sind Sunnah.'),[t('salamKurz','sitz-r',true),t('salamKurz','sitz-l',true)],grusse);
      else{const f=hanbali?'salam':'salamKurz';add(r,T('Friedensgruß (Salam)'),hanafi?WADSCHIB:FARD,T('Zweimal grüßen, zuerst nach rechts, dann nach links. Das Wenden des Kopfes ist Sunnah. Damit endet das Gebet.'),[t(f,'sitz-r',true),t(f,'sitz-l',true)],grusse)}
    }
  }
  return out;
}
const PFLICHT_HINWEIS={
  hanafi:T('Hanafitisch zählen Fard und Wadschib zur Pflicht.'),
  maliki:T('Malikitisch sind auch betonte Sunnahs enthalten, denn wer mehrere davon absichtlich weglässt, macht das Gebet ungültig.'),
  schafii:T('Schafiitisch sind nur die Grundpfeiler enthalten, dazu der zweite Friedensgruß als Sunnah. Das erste Sitzen und der Qunut sind Sunnah und entfallen hier.'),
  hanbali:T('Hanbalitisch sind Grundpfeiler und Pflichtteile enthalten, darum auch die Takbire und die Lobpreisungen je einmal.')};

// ---- Figur: Seitenansicht, Blick nach rechts zur Qibla ----
// Gelenke: T Zehen, A Knöchel, K Knie, H Hüfte, S Schulter, C Kopf, E Ellbogen, W Hand, r Kopfneigung
const STEH={T:[176,263],A:[153,258],K:[153,203],H:[150,146],S:[150,76],C:[154,40],r:8};
const SITZ={T:[112,262],A:[124,256],K:[198,250],H:[136,232],S:[140,158],C:[145,122],E:[158,196],W:[188,232],r:14};
const POSEN={
  'steh-seite':{...STEH,E:[146,114],W:[156,150]},
  'steh-nabel':{...STEH,E:[143,114],W:[173,140],unter:1},
  'steh-brust':{...STEH,E:[143,115],W:[176,115],unter:1},
  'steh-bitte':{...STEH,E:[158,112],W:[188,88],r:4},
  'heb-ohren':{...STEH,E:[172,96],W:[178,46]},
  'heb-schultern':{...STEH,E:[168,104],W:[182,66]},
  'ruku':{T:[176,263],A:[153,258],K:[150,203],H:[140,146],S:[210,134],C:[245,128],E:[190,166],W:[160,198],r:72},
  'knie':{T:[112,262],A:[122,256],K:[178,252],H:[166,196],S:[172,126],C:[180,90],E:[180,164],W:[196,196],r:20},
  'sudschud':{T:[92,264],A:[96,250],K:[152,252],H:[142,192],S:[202,216],C:[240,245],E:[187,236],W:[222,260],r:98},
  'sitz':SITZ,'sitz-finger':{...SITZ,finger:1},'sitz-r':{...SITZ,r:6,kopf:'r'},'sitz-l':{...SITZ,r:6,kopf:'l'}};
const PT=['T','A','K','H','S','C','E','W'];
const unten=p=>p==='sudschud'||p.startsWith('sitz');
// Verbindung zweier Kreise als gefüllte Form
function kapsel(a,ra,b,rb){
  const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;
  const w=Math.atan2(dy,dx),o=Math.acos(Math.max(-1,Math.min(1,(ra-rb)/l)));
  const p=(c,r,x)=>`${(c[0]+r*Math.cos(x)).toFixed(1)} ${(c[1]+r*Math.sin(x)).toFixed(1)}`;
  return `M${p(a,ra,w+o)}A${ra} ${ra} 0 ${2*Math.PI-2*o>Math.PI?1:0} 1 ${p(a,ra,w-o)}L${p(b,rb,w-o)}A${rb} ${rb} 0 ${2*o>Math.PI?1:0} 1 ${p(b,rb,w+o)}Z`;
}
const HAUT='#c99a72',HAUTD='#a87c57',ROBE='#ece6d6',RAND='#a59c85',BART='#33291f';
function kopfSeite(p){
  // Ohne Gesichtszüge gezeichnet
  const [x,y]=p.C;
  if(p.kopf)return `<g transform="translate(${x} ${y}) rotate(${p.r})">${kopfVorn(p.kopf==='r'?.75:-.75,true)}</g>`;
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${p.r.toFixed(1)})">
<ellipse cx="0" cy="0" rx="15" ry="18" fill="${HAUT}"/><path d="M13-2l6 6-6 3z" fill="${HAUT}"/>
<path d="M-5 2C-5 12 0 26 10 27 17 26 17 14 15 8 9 11 3 8 0 0z" fill="${BART}"/><ellipse cx="-4" cy="2" rx="3" ry="4.5" fill="${HAUTD}"/>
<path d="M-17-3C-20-24 16-28 17-6 8-10-6-9-17-3z" fill="#fff" stroke="${RAND}"/><path d="M-15-9C-6-17 8-18 16-11M-12-16C-4-22 6-23 13-17" fill="none" stroke="${RAND}"/></g>`;
}
// Kopf von vorn; w: Drehung, positiv = zur rechten Schulter des Imams (links im Bild).
// Im Seitenbild (seite) genügt eine angedeutete Drehung zum oder weg vom Betrachter.
function kopfVorn(w=0,seite=false){
  if(seite&&w<0)return `<ellipse rx="15" ry="18" fill="${HAUT}"/><path d="M-15-2C-22-26 22-26 15-2 12 14-12 14-15-2z" fill="#fff" stroke="${RAND}"/>`;
  const d=seite?0:-w*9;
  return `<ellipse rx="15" ry="18" fill="${HAUT}"/><path d="M${-13+d*.2} 2C${-12+d*.4} 26 ${12+d*.4} 26 ${13+d*.2} 2 ${8+d} 9 ${-8+d} 9 ${-13+d*.2} 2z" fill="${BART}"/><path d="M${d-2} 3q2 3 4 0" fill="none" stroke="${HAUTD}" stroke-width="2"/>${w&&!seite?`<ellipse cx="${w>0?12:-12}" cy="1" rx="3" ry="4.5" fill="${HAUTD}"/>`:''}<path d="M-17-4C-20-27 20-27 17-4 8-9-8-9-17-4z" fill="#fff" stroke="${RAND}"/><path d="M-14-11C-5-17 5-17 14-11" fill="none" stroke="${RAND}"/>`;
}
function zeichne(p){
  const koerper=[kapsel(p.A,11,p.K,17),kapsel(p.K,17,p.H,23),kapsel(p.H,23,p.S,17)].join('');
  const arm=kapsel(p.S,11,p.E,10)+kapsel(p.E,10,p.W,8);
  const m=[(p.S[0]+p.C[0])/2,(p.S[1]+p.C[1])/2];
  let hand=`<circle cx="${p.W[0].toFixed(1)}" cy="${p.W[1].toFixed(1)}" r="7.5" fill="${HAUT}" stroke="${HAUTD}"/>`;
  if(p.finger)hand+=`<path d="M${(p.W[0]+4).toFixed(1)} ${(p.W[1]-1).toFixed(1)}l14-4" stroke="${HAUT}" stroke-width="5" stroke-linecap="round"/>`;
  // Verschränkte Hände: die linke liegt unter der rechten
  const links=p.unter?`<circle cx="${p.W[0]+3}" cy="${p.W[1]+7}" r="7" fill="${HAUT}" stroke="${HAUTD}"/>`:'';
  $('imam').innerHTML=`<path d="${kapsel(p.A,8,p.T,5)}" fill="${HAUT}" stroke="${HAUTD}"/>
<path d="${kapsel(p.S,8,m,8)}" fill="${HAUT}"/><path d="${koerper}" fill="${RAND}" stroke="${RAND}" stroke-width="3" stroke-linejoin="round"/><path d="${koerper}" fill="${ROBE}"/>
${kopfSeite(p)}${links}<path d="${arm}" fill="${RAND}" stroke="${RAND}" stroke-width="3" stroke-linejoin="round"/><path d="${arm}" fill="#f7f3e8"/>${hand}`;
}
let jetzt=POSEN['steh-seite'],poseName='steh-seite',anim=0;
const ruhig=matchMedia('(prefers-reduced-motion: reduce)');
function bewege(name){
  if(name===poseName)return;
  const weg=[];
  // Zwischen Stehen und Boden immer über die Knie
  if(unten(name)!==unten(poseName))weg.push(POSEN.knie);
  weg.push(POSEN[name]);poseName=name;cancelAnimationFrame(anim);
  $('imamsvg').setAttribute('aria-label',T('Imam: {haltung}',{haltung:poseText(name)}));
  if(ruhig.matches){jetzt=POSEN[name];zeichne(jetzt);return}
  let von=jetzt,start=performance.now();const dauer=weg.length>1?650:800;
  const lauf=t=>{
    const x=Math.min(1,Math.max(0,(t-start)/dauer)),e=x<.5?2*x*x:1-(2-2*x)**2/2,ziel=weg[0];
    if(x>=1){jetzt=ziel;weg.shift();von=jetzt;start=t}
    else{jetzt={r:von.r+(ziel.r-von.r)*e};for(const k of PT)jetzt[k]=[0,1].map(i=>von[k][i]+(ziel[k][i]-von[k][i])*e)}
    zeichne(jetzt);
    if(weg.length)anim=requestAnimationFrame(lauf);
  };
  anim=requestAnimationFrame(lauf);
}
function poseText(n){
  if(n.startsWith('heb'))return T('steht mit erhobenen Händen');
  if(n==='steh-bitte')return T('steht mit zum Bittgebet erhobenen Händen');
  if(n.startsWith('steh'))return T('steht');
  return {ruku:T('verbeugt sich'),sudschud:T('in der Niederwerfung'),sitz:T('sitzt'),'sitz-finger':T('sitzt, Zeigefinger ausgestreckt'),'sitz-r':T('sitzt, Kopf nach rechts'),'sitz-l':T('sitzt, Kopf nach links')}[n];
}

// ---- Detailbilder ----
function vorn(l,r,w=0,linie=''){ // Ellbogen und Hände: [[x,y],[x,y]] je Bildseite
  const arm=([e,h],s)=>`<path d="M${s} 62L${e}L${h}" fill="none" stroke="${RAND}" stroke-width="17" stroke-linejoin="round" stroke-linecap="round"/><path d="M${s} 62L${e}L${h}" fill="none" stroke="#f7f3e8" stroke-width="14" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${h[0]}" cy="${h[1]}" r="6.5" fill="${HAUT}" stroke="${HAUTD}"/>`;
  return `<path d="M34 125L38 64Q40 52 60 51 80 52 82 64L86 125z" fill="${ROBE}" stroke="${RAND}"/>${linie}<g transform="translate(60 30)">${kopfVorn(w)}</g>${arm(r,80)}${arm(l,40)}`;
}
const fuss=(x,y,w)=>`<ellipse cx="${x}" cy="${y}" rx="17" ry="6.5" transform="rotate(${w} ${x} ${y})" fill="${HAUT}" stroke="${HAUTD}"/>`;
// Gestrichelte Linie auf Höhe des Bauchnabels, damit die Lage der Hände erkennbar ist
const nabel=`<path d="M12 103H108" stroke="var(--gold)" stroke-width="2.5" stroke-dasharray="4 4"/>`;
const DETAIL={
  'heb-ohren':[T('Hände an den Ohren'),()=>vorn([[22,72],[34,34]],[[98,72],[86,34]])],
  'heb-schultern':[T('Hände auf Schulterhöhe'),()=>vorn([[20,82],[28,54]],[[100,82],[92,54]])],
  'steh-nabel':[T('Arme verschränkt, Hände unter dem Nabel (Linie)'),()=>vorn([[29,92],[66,113]],[[91,92],[50,116]],0,nabel)],
  'steh-brust':[T('Arme verschränkt, Hände über dem Nabel (Linie) und unter der Brust'),()=>vorn([[28,87],[66,87]],[[92,87],[50,91]],0,nabel)],
  'steh-seite':[T('Arme an den Seiten'),()=>vorn([[31,88],[30,113]],[[89,88],[90,113]])],
  'steh-bitte':[T('Hände zum Bittgebet'),()=>vorn([[28,88],[51,70]],[[92,88],[69,70]])],
  'salam-r':[T('Kopf nach rechts'),()=>vorn([[30,88],[42,114]],[[90,88],[78,114]],1)+'<path d="M34 16H12m0 0 7-6m-7 6 7 6" fill="none" stroke="var(--gold)" stroke-width="3" stroke-linecap="round"/>'],
  'salam-l':[T('Kopf nach links'),()=>vorn([[30,88],[42,114]],[[90,88],[78,114]],-1)+'<path d="M86 16h22m0 0-7-6m7 6-7 6" fill="none" stroke="var(--gold)" stroke-width="3" stroke-linecap="round"/>'],
  'iftirasch':[T('Von hinten: auf dem linken Fuß, rechter Fuß aufgestellt'),()=>`${fuss(50,103,0)}${fuss(92,90,-78)}<path d="M38 20Q60 8 82 20L88 84Q86 99 60 99 34 99 32 84z" fill="${ROBE}" stroke="${RAND}"/>`],
  'tawarruk':[T('Von hinten: Gesäß am Boden, linker Fuß unter dem rechten Bein'),()=>`${fuss(92,104,6)}${fuss(97,86,-74)}<path d="M32 26Q54 14 76 26L82 92Q80 109 54 109 28 109 26 92z" fill="${ROBE}" stroke="${RAND}"/>`],
  'finger':[T('Rechte Hand mit Zeigefinger'),()=>`<path d="M4 88L44 62 60 90 18 118z" fill="#f7f3e8" stroke="${RAND}"/><rect x="42" y="50" width="38" height="36" rx="14" fill="${HAUT}" stroke="${HAUTD}" transform="rotate(-12 60 68)"/><path d="M72 58L108 46" stroke="${HAUTD}" stroke-width="13" stroke-linecap="round"/><path d="M72 58L108 46" stroke="${HAUT}" stroke-width="11" stroke-linecap="round"/><path d="M60 68q10 4 20-1M60 76q9 4 18-1" fill="none" stroke="${HAUTD}" stroke-width="2"/>`]};

// ---- Ton ----
const ton=$('lton');
const synth='speechSynthesis' in window?window.speechSynthesis:null;
let stimme=null;
function sucheStimme(){if(!synth)return;const v=synth.getVoices().filter(x=>/^ar\b/i.test(x.lang.replace('_','-')));stimme=v.find(x=>/SA/i.test(x.lang))||v[0]||null;if(gezeigt)zeigeTonHinweis()}
let gezeigt=false;
const pad3=n=>String(n).padStart(3,'0');
// Liefert die Tonquelle eines Abschnitts: {datei} | {sprich} | null
function quelle(x){
  if(x.koran)return D.aufnahmen.suren.includes(+x.koran.slice(0,3))?{datei:'audio/gebet/quran/'+x.koran+'.mp3'}:null;
  if(x.id&&D.aufnahmen.formeln.includes(x.id))return {datei:'audio/gebet/'+x.id+'.mp3'};
  return stimme?{sprich:x.ar}:null;
}
// Aufnahmen vorab laden, damit sie ohne Netzpause beginnen. Fehlt eine noch, spielt die normale Adresse.
const geladen=new Map();
function ladeVor(s){
  if(!s)return;
  for(const x of abschnitte(s)){
    const d=!x.ruhe&&quelle(x)?.datei;
    if(!d||geladen.has(d))continue;
    geladen.set(d,null);
    fetch(d).then(a=>{if(!a.ok)throw new Error(a.status);return a.blob()}).then(b=>geladen.set(d,URL.createObjectURL(b))).catch(()=>geladen.delete(d));
  }
}
class Halt extends Error{}
let lauf=0; // jede neue Wiedergabe oder Pause macht ältere Läufe ungültig
const pruefe=n=>{if(n!==lauf)throw new Halt()};
let warteEnde=null;
const warte=ms=>new Promise(r=>{const t=setTimeout(()=>{warteEnde=null;r()},ms);warteEnde=()=>{clearTimeout(t);warteEnde=null;r()}});
const lesezeit=x=>Math.max(1600,x.ar.split(/\s+/).length*(istAnfaenger()?700:480));
function spiele(q,x){
  return new Promise(res=>{
    let fertig=false,wd=0;
    const ende=ok=>{if(fertig)return;fertig=true;clearTimeout(wd);ton.onended=ton.onerror=null;warteEnde=null;res(ok)};
    warteEnde=()=>ende(true);
    if(q.datei){
      ton.onended=()=>ende(true);ton.onerror=()=>ende(false);
      const adr=geladen.get(q.datei)||new URL(q.datei,location.href).href;
      if(ton.src===adr&&!ton.error)ton.currentTime=0;else ton.src=adr; // Wiederholungen nicht neu laden
      ton.playbackRate=istAnfaenger()?.9:1;
      Promise.resolve(ton.play()).catch(()=>ende(false));
      wd=setTimeout(()=>ende(false),90000);
    }else{
      const u=new SpeechSynthesisUtterance(q.sprich);u.lang=stimme.lang;u.voice=stimme;u.rate=istAnfaenger()?.7:.85;
      u.onend=()=>ende(true);u.onerror=()=>ende(false);
      window._lu=u; // Referenz halten, sonst bleibt onend in Safari aus
      synth.speak(u);
      // onend fehlt auf manchen Geräten
      wd=setTimeout(()=>ende(true),lesezeit(x)*2.5+4000);
    }
  });
}
function stopTon(){try{ton.pause()}catch(e){}if(synth)synth.cancel();if(warteEnde)warteEnde()}

// ---- Wiedergabe ----
let gebet='fajr',schritte=[],si=0,zi=0,spielt=false,wach=null;
// Abschnitte eines Schritts: je Formel einer, je Vers einer
function abschnitte(s){
  return s.teile.flatMap(t=>{
    if(t.sure){
      const v=D.suren[t.sure].v;
      return v.map(([ar,um,de],i)=>({ar,um:T.um(um),de:T(de),koran:pad3(t.sure)+pad3(i+1),pose:t.pose,laut:t.laut,mal:1})).slice(t.sure===1?1:0);
    }
    if(!t.f)return [{ruhe:t.ruhe,pose:t.pose}];
    const f=F[t.f];return [{id:t.f,...f,um:T.um(f.um),de:T(f.de),pose:t.pose,laut:t.laut,mal:t.mal}];
  });
}
async function abspielen(n,nurHoeren=false){
  const dicht=opt.alles||nurHoeren; // alles wird laut vorgetragen: Rezitationen dicht aneinander
  for(;;){
    const s=schritte[si],abs=abschnitte(s);
    for(;zi<abs.length;zi++){
      const x=abs[zi];markiere(zi);bewege(x.pose);
      if(x.ruhe){await warte(dicht?1000:x.ruhe*1000);pruefe(n);continue}
      if(!dicht){await warte(ruhig.matches?200:x.id==='takbir'||x.id==='sami'?250:700);pruefe(n)}
      const q=x.laut||dicht?quelle(x):null;
      for(let i=0;i<x.mal;i++){
        let ok=false;
        if(q){ok=await spiele(q,x);pruefe(n)}
        if(!ok){await warte(lesezeit(x));pruefe(n)}
        await warte(dicht?100:x.laut?350:250);pruefe(n);
      }
      // Bewegungen auslaufen lassen
      if(!dicht&&(x.id==='takbir'||x.id==='sami')){await warte(500);pruefe(n)}
    }
    if(nurHoeren||si===schritte.length-1){zi=0;halt(si===schritte.length-1&&!nurHoeren);return}
    if(istAnfaenger()){zi=abs.length;halt();return} // Anfänger gehen selbst weiter
    si++;zi=0;zeigeSchritt();await warte(dicht?100:500);pruefe(n);
  }
}
function start(nurHoeren=false){
  stopGebetsruf();$('lvorher').open=false; // sonst liegt der Imam unter dem aufgeklappten Text
  lauf++;stopTon();spielt=true;knoepfe();
  if(zi>=abschnitte(schritte[si]).length)zi=0;
  try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(w=>{if(spielt)wach=w;else w.release()}).catch(()=>{})}catch(e){}
  const n=lauf;abspielen(n,nurHoeren).catch(e=>{if(!(e instanceof Halt)){console.error(e);if(n===lauf)halt()}});
}
function stopGebetsruf(){const a=$('aud');if(a&&!a.paused&&!a.muted)a.pause()}
function halt(ende=false){
  lauf++;spielt=false;stopTon();
  if(wach){wach.release().catch(()=>{});wach=null}
  knoepfe(ende);
}
function gehe(i,los=spielt){
  const war=los;if(i<0||i>=schritte.length)return;
  halt();$('lvorher').open=false;si=i;zi=0;zeigeSchritt();
  // Auf kleinen Handys läge der neue Schritt sonst unter dem sichtbaren Bereich
  if($('ltitel').getBoundingClientRect().bottom>$('lscroll').getBoundingClientRect().bottom-60)scrolleZu($('ltitel'),true,true);
  if(war)start();
}

// ---- Anzeige ----
const icon=d=>`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${d}</svg>`;
const PLAY=icon('<path d="M8 5v14l11-7z"/>'),PAUSE=icon('<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>');
function knoepfe(ende=false){
  if(!schritte.length)return;
  const letzt=si===schritte.length-1,fertig=!spielt&&zi>0&&zi>=abschnitte(schritte[si]).length;
  $('lplay').innerHTML=spielt?PAUSE+T('Pause'):ende?PLAY+T('Von vorn'):PLAY+(fertig?T('Nochmal'):T('Vorbeten'));
  $('lplay').dataset.ende=ende?1:'';
  $('lprev').disabled=si===0;$('lnext').disabled=letzt;
  $('lnext').classList.toggle('bereit',fertig&&!letzt);
  $('lhoer').hidden=spielt||!abschnitte(schritte[si]).some(x=>x.ar&&!x.laut&&quelle(x))||opt.alles;
  if(ende)$('lstand').textContent=T('Das Gebet ist beendet. Möge Allah es annehmen.');
  else if(fertig&&!letzt)$('lstand').textContent=T('Tippe auf „Weiter“, wenn du so weit bist.');
  else $('lstand').textContent='';
}
function markiere(i){
  document.querySelectorAll('#ltext .ab').forEach(e=>{const an=+e.dataset.i===i;e.classList.toggle('an',an);
    if(an&&spielt)scrolleZu(e)});
}
// Sichtbarer Textbereich: unter dem Bild des Imams bis zum Ende von .lscroll
function scrolleZu(e,oben=false,immer=false){
  const l=$('lscroll'),r=l.getBoundingClientRect(),b=e.getBoundingClientRect();
  const o=r.top+document.querySelector('.buehne').offsetHeight+8,u=r.bottom-8;
  if(oben){if(immer||b.top<o)l.scrollTop+=b.top-o;return}
  if(b.top<o||b.bottom>u)l.scrollBy({top:b.top<o||b.height>u-o?b.top-o:b.bottom-u,behavior:ruhig.matches?'auto':'smooth'});
}
function zeigeSchritt(){
  const s=schritte[si],g=GEBETE[gebet],anf=istAnfaenger(),abs=abschnitte(s);
  $('lrak').innerHTML=Array.from({length:g.rak},(_,i)=>`<li class="${i+1===s.rak?'an':i+1<s.rak?'fertig':''}"${i+1===s.rak?' aria-current="step"':''}>${i+1}</li>`).join('');
  $('lraktxt').textContent=T('Gebetseinheit {n} von {alle}',{n:s.rak,alle:g.rak});
  $('lnr').textContent=T('Schritt {n} von {alle}',{n:si+1,alle:schritte.length});
  $('lbalken').style.width=((si+1)/schritte.length*100)+'%';
  $('ltitel').textContent=s.titel;
  $('lart').textContent=s.art||'';$('lart').hidden=!s.art;$('lart').classList.toggle('sunnah',s.art===BETONT);
  $('lhilfe').textContent=s.text;$('lhilfe').hidden=!anf;
  $('ldet').hidden=!anf;
  $('ldet').innerHTML=s.det.map(d=>{const [n,f]=DETAIL[d];return `<figure><svg viewBox="0 0 120 125" role="img" aria-label="${n}">${f()}</svg><figcaption>${n}</figcaption></figure>`}).join('');
  $('ltext').innerHTML=abs.map((x,i)=>x.ruhe?'':`<div class="ab" data-i="${i}"><div class="abk"><span class="${x.laut?'laut':'leise'}">${x.laut?T('laut'):T('leise')}</span>${x.mal>1?`<span>${T('{n}-mal',{n:x.mal})}</span>`:''}</div><p class="ar" lang="ar" dir="rtl">${x.ar}</p>${T.code==='ar'?'':`<p class="um">${x.um}</p><p class="de">${x.de}</p>`}</div>`).join('')||`<p class="note">${T('Hier wird nichts gesprochen.')}</p>`;
  $('ltext').classList.toggle('kurz',!anf);
  document.querySelectorAll('#labl button').forEach((b,i)=>{if(i===si)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
  if(location.hash==='#lernen'){ladeVor(s);ladeVor(schritte[si+1])}
  bewege(abs[0].pose);knoepfe();scrolleZu($('ltitel'),true);
}
function zeigeTonHinweis(){
  $('ltonnote').textContent=T('Für den malikitischen Qunut, den malikitischen Taschahhud, den kurzen Segen auf den Propheten, den langen Friedensgruß und „Subhana llah“ gibt es noch keine Aufnahme. ')+(stimme?T('Diese Stellen spricht die arabische Stimme deines Geräts.'):T('Diese Stellen bleiben stumm, weil dein Gerät keine arabische Stimme hat.'));
}
function waehle(k){
  halt();gebet=k;const g=GEBETE[k];
  document.querySelectorAll('#ltabs button[data-g]').forEach(b=>b.setAttribute('aria-selected',b.dataset.g===k));
  $('lpanel').setAttribute('aria-labelledby','lt-'+k);
  $('lkopf').textContent=T('{gebet} ({name}), {n} Gebetseinheiten',{gebet:g.de,name:g.lat,n:g.rak});
  $('lsub').textContent=`${SCHULEN[opt.schule].de} · ${ZIELE[opt.ziel]}`;
  $('lbedeckt').textContent=BEDECKT[opt.schule];
  $('lhoerbar').hidden=opt.schule!=='schafii';
  $('lvquelle').textContent=opt.schule==='schafii'?T('Nach „Die Zusammenfassung“ von Abdullah al-Harari, Kapitel 5 bis 17.'):opt.schule==='hanafi'?T('Bedeckung nach „al-Fiqh ala l-madhahib al-arba’a“ von al-Dschaziri und SeekersGuidance.'):T('Bedeckung nach „al-Fiqh ala l-madhahib al-arba’a“ von al-Dschaziri.');
  $('lpflicht').hidden=!istPflicht();
  $('lpflicht').textContent=T('Dieses Lernziel zeigt nur die Pflichtbestandteile. ')+PFLICHT_HINWEIS[opt.schule]+T(' Es ist ein Einstieg: Nimm die Sunnah-Teile nach und nach dazu. In der Gemeinschaft folgst du dem Imam.');
  schritte=ablauf(k);si=0;zi=0;
  let r=0;
  $('labl').innerHTML=schritte.map((s,i)=>(s.rak!==r?`${r?'</div>':''}<h3>${T('Gebetseinheit {n}',{n:r=s.rak})}</h3><div>`:'')+`<button type="button" data-i="${i}">${s.titel}</button>`).join('')+'</div>';
  gezeigt=true;zeigeTonHinweis();zeigeSchritt();
}

// ---- Bedienung ----
$('ltabs').insertAdjacentHTML('afterbegin',Object.entries(GEBETE).map(([k,g])=>`<button type="button" role="tab" id="lt-${k}" data-g="${k}" aria-controls="lpanel" aria-selected="false"><b>${g.de}</b><span>${g.lat}</span></button>`).join(''));
$('ltabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b)waehle(b.dataset.g)});
$('lplay').onclick=()=>{if(spielt)halt();else{if($('lplay').dataset.ende){si=0;zi=0;zeigeSchritt()}start()}};
$('lprev').onclick=()=>gehe(si-1);
$('lnext').onclick=()=>gehe(si+1,spielt||$('lnext').classList.contains('bereit'));
$('lhoer').onclick=()=>{zi=0;start(true)};
$('labl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;gehe(+b.dataset.i)});
// Teilwaschung als Popup
function zeigeTeilwaschung(auf){
  if(auf){halt();$('twin').innerHTML=window.Teilwaschung.html(opt.schule,istPflicht())}
  $('twsheet').hidden=!auf;
  if(auf){$('twin').scrollTop=0;$('twclose').focus()}else $('twbtn').focus();
}
$('twbtn').onclick=()=>zeigeTeilwaschung(true);
$('twclose').onclick=()=>zeigeTeilwaschung(false);
$('twsheet').addEventListener('click',e=>{if(e.target===$('twsheet'))zeigeTeilwaschung(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('twsheet').hidden)zeigeTeilwaschung(false)});
addEventListener('hashchange',()=>{$('twsheet').hidden=true});
addEventListener('hashchange',()=>{if(location.hash==='#lernen'){ladeVor(schritte[si]);ladeVor(schritte[si+1])}else if(spielt)halt()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&spielt)halt()});
// Der Gebetsruf hat Vorrang
$('aud').addEventListener('play',()=>{if(!$('aud').muted&&spielt)halt()});

// ---- Einstellungen ----
$('lschule').insertAdjacentHTML('beforeend',Object.entries(SCHULEN).map(([k,s])=>`<label><input type="radio" name="lschule" value="${k}"${k===opt.schule?' checked':''}>${s.de}</label>`).join(''));
$('lziel').insertAdjacentHTML('beforeend',[['anfaenger',T('Schritt für Schritt mit Erklärungen, Umschrift, Übersetzung und kurzen Suren. Nach jedem Schritt wartet der Imam auf dich.')],['auffrischen',T('Der Imam betet ohne Unterbrechung durch, mit mehr Suren und ohne Erklärungen.')],['anfaengerPflicht',T('Nur die Pflichtbestandteile, Schritt für Schritt mit Erklärungen. Gut für den Einstieg.')],['auffrischenPflicht',T('Nur die Pflichtbestandteile, ohne Unterbrechung und ohne Erklärungen.')]].map(([k,t])=>`<label><input type="radio" name="lziel" value="${k}"${k===opt.ziel?' checked':''}><span>${ZIELE[k]}<small>${t}</small></span></label>`).join(''));
$('lalles').checked=opt.alles;
const neu=()=>{store.set(SKEY,opt);waehle(gebet)};
$('lschule').addEventListener('change',e=>{opt.schule=e.target.value;neu()});
$('lziel').addEventListener('change',e=>{opt.ziel=e.target.value;neu()});
$('lalles').addEventListener('change',e=>{opt.alles=e.target.checked;neu()});

if(synth){sucheStimme();synth.addEventListener&&synth.addEventListener('voiceschanged',()=>{sucheStimme();if(!spielt&&schritte.length)knoepfe()})}
zeichne(jetzt);waehle('fajr');
window.Lernen={ablauf,SCHULEN,GEBETE,abschnitte}; // für Tests
}
