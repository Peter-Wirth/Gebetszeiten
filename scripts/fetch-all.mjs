// Holt jede Nacht die Gebetszeiten für alle Städte aus cities.json.
// IVWP-Städte: heutige Zeiten von ivwp.de. DITIB-Städte: ca. 30 Tage im Voraus von ezanvakti.emushaf.net (Diyanet-Daten).
// Ergebnis: data/<stadt>.json, für Hamburg zusätzlich ivwp.json (ältere App-Versionen).
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { parse } from './fetch-ivwp.mjs';

const ROOT = new URL('../', import.meta.url);
const KEEP_DAYS = 60;
const UA = { 'User-Agent': 'Mozilla/5.0 (Gebetszeiten-App)' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin' }).format(new Date());
const hhmm = /^([01]\d|2[0-3]):[0-5]\d$/;
const KEYS = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

async function getText(url, tries = 3) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, { headers: UA });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.text();
    } catch (e) {
      if (i >= tries) throw e;
      await sleep(15000 * i);
    }
  }
}
const readJson = async (file, fallback) => { try { return JSON.parse(await readFile(file, 'utf8')); } catch { return fallback; } };

async function ivwpToday(city) {
  const t = parse(await getText(city.url));
  return { [today]: { date: today, ...t } };
}

async function ditibMonth(city) {
  const list = JSON.parse(await getText(`https://ezanvakti.emushaf.net/vakitler/${city.ditib}`));
  const out = {};
  for (const v of list) {
    const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(v.MiladiTarihKisa || '');
    if (!m) continue;
    const date = `${m[3]}-${m[2]}-${m[1]}`;
    const t = { fajr: v.Imsak, sunrise: v.Gunes, dhuhr: v.Ogle, asr: v.Ikindi, maghrib: v.Aksam, isha: v.Yatsi };
    if (KEYS.every(k => hhmm.test(t[k]))) out[date] = { date, ...t };
  }
  if (!out[today]) throw new Error('kein Eintrag für heute');
  return out;
}

const { cities } = await readJson(new URL('cities.json', ROOT), { cities: [] });
await mkdir(new URL('data/', ROOT), { recursive: true });
const cutoff = new Date(Date.now() - KEEP_DAYS * 864e5).toISOString().slice(0, 10);
let failed = 0;
for (const c of cities) {
  const file = new URL(`data/${c.id}.json`, ROOT);
  const data = await readJson(file, { days: {} });
  const future = Object.keys(data.days).filter(d => d >= today).length;
  const need = c.source === 'ivwp' ? !data.days[today] : future < 20;
  if (!need && !process.env.FORCE) continue;
  try {
    Object.assign(data.days, c.source === 'ivwp' ? await ivwpToday(c) : await ditibMonth(c));
    for (const d of Object.keys(data.days)) if (d < cutoff) delete data.days[d];
    data.city = c.name; data.source = c.source; data.updated = new Date().toISOString();
    await writeFile(file, JSON.stringify(data) + '\n');
    if (c.id === 'hamburg') await writeFile(new URL('ivwp.json', ROOT), JSON.stringify({ days: data.days, updated: data.updated, source: c.url }, null, 2) + '\n');
    console.log('OK  ', c.name, c.source);
  } catch (e) {
    failed++;
    console.log('FEHLER', c.name, c.source, e.message);
  }
  await sleep(c.source === 'ivwp' ? 1500 : 800);
}
console.log(`Fertig, ${failed} Fehler.`);
