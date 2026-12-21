# Gebetszeiten Hamburg

Anzeigetafel mit den Gebetszeiten der IVWP-Moschee Hamburg.

- `index.html` ist die App (läuft komplett im Browser).
- `ivwp.json` enthält die Zeiten von ivwp.de. Die GitHub Action `.github/workflows/ivwp.yml` holt sie jede Nacht ab ca. 00:20 Uhr (mehrere Versuche, falls ivwp.de nicht antwortet).
- Fehlt der heutige Tag in `ivwp.json`, berechnet die App die Zeiten selbst (auf IVWP abgestimmt).

Manuell abrufen: Reiter **Actions** → „IVWP-Gebetszeiten abrufen“ → **Run workflow**.
