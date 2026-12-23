// Prüft für eine Liste von Städten, ob ivwp.de eine Gebetszeiten-Seite hat.
// Gibt es keine, wird die passende DITIB/Diyanet-Stadt (über ezanvakti.emushaf.net) hinterlegt.
// Ergebnis: cities.json. Läuft per GitHub Action (.github/workflows/probe-cities.yml).
import { writeFile } from 'node:fs/promises';
import { parse } from './fetch-ivwp.mjs';

// [Anzeigename, Bundesland-ID bei Diyanet]
const STATES = { BW: 850, BY: 851, BE: 852, HB: 854, HH: 855, HE: 856, NI: 857, NW: 859, SL: 861, SH: 865 };
const CANDIDATES = [
  ['Hamburg', 'HH'],
  // Schleswig-Holstein
  ['Ahrensburg', 'SH'], ['Bad Bramstedt', 'SH'], ['Bad Oldesloe', 'SH'], ['Bad Schwartau', 'SH'], ['Bad Segeberg', 'SH'],
  ['Brunsbüttel', 'SH'], ['Eckernförde', 'SH'], ['Elmshorn', 'SH'], ['Eutin', 'SH'], ['Flensburg', 'SH'], ['Geesthacht', 'SH'],
  ['Glinde', 'SH'], ['Glückstadt', 'SH'], ['Heide', 'SH'], ['Husum', 'SH'], ['Itzehoe', 'SH'], ['Kaltenkirchen', 'SH'],
  ['Kiel', 'SH'], ['Lauenburg', 'SH'], ['Lübeck', 'SH'], ['Mölln', 'SH'], ['Neumünster', 'SH'], ['Norderstedt', 'SH'],
  ['Pinneberg', 'SH'], ['Quickborn', 'SH'], ['Ratzeburg', 'SH'], ['Reinbek', 'SH'], ['Rendsburg', 'SH'], ['Schleswig', 'SH'],
  ['Schwarzenbek', 'SH'], ['Uetersen', 'SH'], ['Wedel', 'SH'],
  // Niedersachsen / Bremen
  ['Buxtehude', 'NI'], ['Stade', 'NI'], ['Lüneburg', 'NI'], ['Buchholz', 'NI'], ['Winsen', 'NI'], ['Cuxhaven', 'NI'],
  ['Hannover', 'NI'], ['Braunschweig', 'NI'], ['Oldenburg', 'NI'], ['Osnabrück', 'NI'], ['Bremen', 'HB'],
  // Große Städte
  ['Berlin', 'BE'], ['Köln', 'NW'], ['Düsseldorf', 'NW'], ['Dortmund', 'NW'], ['Essen', 'NW'], ['Duisburg', 'NW'],
  ['Frankfurt', 'HE'], ['Stuttgart', 'BW'], ['München', 'BY'], ['Nürnberg', 'BY'],
  // Aus dem Masjid-Tab (Faith Compass)
  ['Wildeshausen', 'NI'], ['Wilhelmshaven', 'NI'], ['Peine', 'NI'], ['Salzgitter', 'NI'], ['Diepholz', 'NI'], ['Leer', 'NI'],
  ['Herford', 'NW'], ['Gelsenkirchen', 'NW'], ['Wuppertal', 'NW'], ['Siegen', 'NW'], ['Düren', 'NW'], ['Euskirchen', 'NW'],
  ['Wiesbaden', 'HE'], ['Mannheim', 'BW'], ['Saarbrücken', 'SL'],
  ['Zürich', 'CH'], ['Basel', 'CH'],
];

const deumlaut = s => s.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
const strip = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss');
const norm = s => strip(s).toUpperCase().replace(/[^A-Z]/g, '');
function slugs(name) {
  const l = name.toLowerCase(), out = new Set();
  for (const base of [deumlaut(l), strip(l), l]) for (const sep of ['_', '-', '']) out.add(base.replace(/\s+/g, sep));
  return [...out];
}
const UA = { 'User-Agent': 'Mozilla/5.0 (Gebetszeiten-App)' };
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function get(url, tries = 3) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, { headers: UA, redirect: 'follow' });
      if (res.status >= 500) throw new Error('HTTP ' + res.status);
      return { status: res.status, text: await res.text(), url: res.url };
    } catch (e) {
      if (i >= tries) return { status: 0, error: e.message };
      await sleep(5000 * i);
    }
  }
}

async function probeIvwp(name, st) {
  let sawError = false;
  const pages = st === 'CH' ? ['switzerland.php', 'schweiz.php', 'germany.php'] : ['germany.php'];
  for (const slug of slugs(name)) for (const page of pages) {
    const url = `https://www.ivwp.de/salah_${slug}/${page}`;
    const r = await get(url);
    await sleep(700);
    if (r.status === 0) { sawError = true; continue; }
    if (r.status !== 200) continue;
    const text = r.text.replace(/<[^>]+>/g, ' ');
    let times; try { times = parse(r.text); } catch { continue; }
    // Zeigt die Seite wirklich diese Stadt? (Name muss im Text stehen)
    const cityOk = norm(text).includes(norm(name)) || norm(deumlaut(text.toLowerCase())).includes(norm(deumlaut(name.toLowerCase())));
    if (!cityOk) continue;
    return { result: 'ivwp', url, times };
  }
  return { result: sawError ? 'error' : 'none' };
}

// Diyanet schreibt manche Städte anders; Leer fehlt dort, nächstgelegen ist Papenburg (ca. 20 km)
const DITIB_ALIAS = { 'Zürich': 'ZURIH', 'Leer': 'PAPENBURG' };
const ilceCache = {};
async function ilceler(id) {
  if (!ilceCache[id]) {
    const r = await get(`https://ezanvakti.emushaf.net/ilceler/${id}`);
    ilceCache[id] = r.status === 200 ? JSON.parse(r.text) : [];
  }
  return ilceCache[id];
}
let swissIds = null;
async function ditibCity(name, st) {
  name = DITIB_ALIAS[name] || name;
  if (st === 'CH') {
    if (!swissIds) {
      const u = await get('https://ezanvakti.emushaf.net/ulkeler');
      const ch = u.status === 200 ? JSON.parse(u.text).find(x => /ISVICRE|SWITZERLAND/i.test(x.UlkeAdi + ' ' + (x.UlkeAdiEn || ''))) : null;
      const r = ch ? await get(`https://ezanvakti.emushaf.net/sehirler/${ch.UlkeID}`) : { status: 0 };
      swissIds = r.status === 200 ? JSON.parse(r.text).map(x => x.SehirID) : [];
    }
    const want = norm(name);
    for (const sid of swissIds) {
      const hit = (await ilceler(sid)).find(x => norm(x.IlceAdi) === want || norm(x.IlceAdiEn || '') === want || norm(x.IlceAdi) === norm(deumlaut(name.toLowerCase())));
      if (hit) return { id: hit.IlceID, name: hit.IlceAdi };
    }
    return null;
  }
  const id = STATES[st];
  await ilceler(id);
  const want = norm(name);
  const list = ilceCache[id];
  const hit = list.find(x => norm(x.IlceAdi) === want || norm(x.IlceAdiEn || '') === want)
    || list.find(x => norm(x.IlceAdi).startsWith(want));
  return hit ? { id: hit.IlceID, name: hit.IlceAdi } : null;
}

const cities = [], report = [];
for (const [name, st] of CANDIDATES) {
  const iv = await probeIvwp(name, st);
  const dt = await ditibCity(name, st);
  const id = norm(deumlaut(name.toLowerCase())).toLowerCase();
  const country = st === 'CH' ? 'CH' : 'DE';
  if (iv.result === 'ivwp') cities.push({ id, name, country, source: 'ivwp', url: iv.url, ditib: dt?.id ?? null });
  else if (iv.result === 'none' && dt) cities.push({ id, name, country, source: 'ditib', ditib: dt.id, ...(DITIB_ALIAS[name] && norm(DITIB_ALIAS[name]) !== norm(name) && !/ZURIH/.test(DITIB_ALIAS[name]) ? { note: 'DITIB-Zeiten von ' + dt.name } : {}) });
  report.push(`${name.padEnd(16)} ivwp=${iv.result}${iv.times ? ' Fajr ' + iv.times.fajr : ''}  ditib=${dt ? dt.name + '#' + dt.id : '-'}`);
}
console.log(report.join('\n'));
await writeFile(new URL('../cities.json', import.meta.url), JSON.stringify({ checked: new Date().toISOString(), cities }, null, 2) + '\n');
console.log(`\n${cities.length} Städte gespeichert (${cities.filter(c => c.source === 'ivwp').length} IVWP, ${cities.filter(c => c.source === 'ditib').length} DITIB).`);
