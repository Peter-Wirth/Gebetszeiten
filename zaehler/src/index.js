// Zähldienst der Gebetszeiten-App (Cloudflare Worker mit D1-Datenbank).
//   POST   /aufruf      Text = UUID   zählt einen Aufruf
//   POST   /loeschen    Text = UUID   löscht den Eintrag (Nutzer hat abgewählt)
//   GET    /zahlen.csv  Authorization: Bearer <SCHLUESSEL>   Liste für Excel
// Gespeichert werden nur UUID, Anzahl, erster und letzter Tag. Keine IP-Adresse, keine Uhrzeit.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

export default {
  async fetch(req, env) {
    const pfad = new URL(req.url).pathname;
    const cors = { 'Access-Control-Allow-Origin': env.APP_ORIGIN, 'Vary': 'Origin' };

    if (req.method === 'POST' && (pfad === '/aufruf' || pfad === '/loeschen')) {
      if (req.headers.get('Origin') !== env.APP_ORIGIN) return new Response(null, { status: 403 });
      if (Number(req.headers.get('Content-Length')) > 36) return new Response(null, { status: 413, headers: cors });
      const id = await req.text();
      if (!UUID.test(id)) return new Response(null, { status: 400, headers: cors });
      if (pfad === '/loeschen') {
        await env.DB.prepare('DELETE FROM nutzer WHERE uuid = ?').bind(id).run();
      } else {
        const tag = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin' }).format(new Date());
        await env.DB.prepare(
          `INSERT INTO nutzer (uuid, aufrufe, erster_aufruf, letzter_aufruf) VALUES (?1, 1, ?2, ?2)
           ON CONFLICT (uuid) DO UPDATE SET aufrufe = aufrufe + 1, letzter_aufruf = ?2`
        ).bind(id, tag).run();
      }
      return new Response(null, { status: 204, headers: cors });
    }

    if (req.method === 'GET' && pfad === '/zahlen.csv') {
      if (!env.SCHLUESSEL || !(await gleich(req.headers.get('Authorization') || '', 'Bearer ' + env.SCHLUESSEL)))
        return new Response('Schlüssel fehlt oder ist falsch.', { status: 401 });
      const { results } = await env.DB.prepare('SELECT * FROM nutzer ORDER BY aufrufe DESC, uuid').all();
      const zeilen = results.map(n => [n.uuid, n.aufrufe, n.erster_aufruf, n.letzter_aufruf].join(';'));
      return new Response(['UUID;Aufrufe;Erster Aufruf;Letzter Aufruf', ...zeilen].join('\r\n') + '\r\n', {
        headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Cache-Control': 'no-store' },
      });
    }

    return new Response('Nicht gefunden', { status: 404 });
  },
};

// Vergleich ohne Zeitunterschied, damit sich der Schlüssel nicht erraten lässt
async function gleich(a, b) {
  const h = t => crypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
  const [x, y] = await Promise.all([h(a), h(b)]);
  return crypto.subtle.timingSafeEqual(x, y);
}
