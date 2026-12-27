# Gebetszeiten Hamburg

Anzeigetafel mit den Gebetszeiten der IVWP-Moschee Hamburg.

- `index.html` ist die App (läuft komplett im Browser).
- `ivwp.json` enthält die Zeiten von ivwp.de. Die GitHub Action `.github/workflows/ivwp.yml` holt sie jede Nacht ab ca. 00:20 Uhr (mehrere Versuche, falls ivwp.de nicht antwortet).
- Fehlt der heutige Tag in `ivwp.json`, berechnet die App die Zeiten selbst (auf IVWP abgestimmt).

Manuell abrufen: Reiter **Actions** → „IVWP-Gebetszeiten abrufen“ → **Run workflow**.

## Gebete lernen

- `lernen.js`: Ablauf der fünf Pflichtgebete je Rechtsschule und Lernziel, Figur und Wiedergabe.
- `lernen-daten.js`: arabische Texte, Umschrift, Übersetzung und die Liste der vorhandenen Aufnahmen (`aufnahmen`).
- `audio/gebet/<formel>.mp3` und `audio/gebet/quran/<sure><vers>.mp3`. Eine neue Aufnahme (z. B. `amin.mp3`) hier ablegen und den Namen in `aufnahmen.formeln` eintragen.

Quellen der Aufnahmen (nur nicht kommerzieller Gebrauch, die Rechte liegen bei den Rezitatoren und Herausgebern):

- Koranverse und Ta'awwudh: Mahmoud Khalil Al-Hussary, everyayah.com
- Takbir und Formeln aus „Hisn al-Muslim“: assabile.com
- Friedensgruß: Scheich Sudais, Mekka, archive.org/details/Night11makkahWitrAndDuaAlQunootAudio

## Version

Die Versionen stehen in `index.html` in der Liste `VERSIONEN` (neueste zuerst) und erscheinen unter Einstellungen → Über die App. Bei jeder Änderung an der App dort einen Eintrag ergänzen (1.1, 1.2, …).
