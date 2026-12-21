// Holt die heutigen Gebetszeiten von ivwp.de und speichert sie in ivwp.json.
// Läuft in der GitHub Action (.github/workflows/ivwp.yml), braucht nur Node 20+.
import { readFile, writeFile } from 'node:fs/promises';

const URL = 'https://www.ivwp.de/salah_hamburg/germany.php';
const FILE = new globalThis.URL('../ivwp.json', import.meta.url);
const LABELS = {
  fajr: 'Morgengebet', sunrise: 'Sonnenaufgang', dhuhr: 'Mittagsgebet',
  asr: 'Nachmittagsgebet', maghrib: 'Abendgebet', isha: 'Nachtgebet',
};
const KEEP_DAYS = 60;

// Heutiges Datum in Hamburg (die Action läuft in UTC)
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin' }).format(new Date());

export function parse(html) {
  const text = html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/\s+/g, ' ');
  const out = {};
  for (const [key, label] of Object.entries(LABELS)) {
    // \b vor dem Namen, damit "Mittagsgebet" nicht in "Nachmittagsgebet" passt
    const m = text.match(new RegExp('(?:^|[^A-Za-zÄÖÜäöüß])' + label + '\\s*:?\\s*(\\d{1,2})[:.](\\d{2})'));
    if (!m) throw new Error('Nicht gefunden: ' + label);
    out[key] = m[1].padStart(2, '0') + ':' + m[2];
  }
  // Plausibilität: Reihenfolge muss stimmen
  const order = Object.keys(LABELS).map(k => out[k]);
  if (order.some((t, i) => i && t <= order[i - 1])) throw new Error('Zeiten unplausibel: ' + order.join(' '));
  return out;
}

async function fetchWithRetry(tries = 5) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(URL, { headers: { 'User-Agent': 'Mozilla/5.0 (Gebetszeiten-App)' } });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return parse(await res.text());
    } catch (e) {
      console.log(`Versuch ${i}/${tries} fehlgeschlagen: ${e.message}`);
      if (i >= tries) throw e;
      await new Promise(r => setTimeout(r, 30000 * i)); // 30 s, 60 s, 90 s ...
    }
  }
}

async function main() {
  let data = { days: {} };
  try { data = JSON.parse(await readFile(FILE, 'utf8')); } catch {}
  data.days ||= {};
  if (data.days[today] && !process.env.FORCE) {
    console.log('Für', today, 'schon vorhanden, nichts zu tun.');
    return;
  }
  const times = await fetchWithRetry();
  data.days[today] = { date: today, ...times };
  // Alte Tage aufräumen
  const cutoff = new Date(Date.now() - KEEP_DAYS * 864e5).toISOString().slice(0, 10);
  for (const d of Object.keys(data.days)) if (d < cutoff) delete data.days[d];
  data.updated = new Date().toISOString();
  data.source = URL;
  await writeFile(FILE, JSON.stringify(data, null, 2) + '\n');
  console.log('Gespeichert:', today, times);
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch(e => { console.error(e); process.exit(1); });
