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

Quellen der Aufnahmen (alle gekürzt oder in der Lautstärke angepasst):

- Gebetsformeln: Recitation by Muhammad Jumah for OpenDua, CC BY 4.0, https://opendua.hdfund.org/licence/audio/ (OD-028, 029, 033, 038, 039, 041, 048, 049, 052, 053, 055, 116, 165, 193, 241)
- Amin: eigene Aufnahme von Peter Wirth
- Schafiitischer Taschahhud: laut Peter Wirth zur Verwendung freigegeben
- Koranverse: Muhammad Ayyub, Aufnahme des König-Fahd-Komplexes Medina, freigegeben zur kostenlosen allgemeinen Nutzung, auch für Apps und Privatwirtschaft (https://qurancomplex.gov.sa/en/?p=3979). Dateien Vers für Vers über everyayah.com
- Gebetsruf Aaqib Azeez: Wikimedia Commons, CC BY-SA 4.0
- Gebetsruf Asim Javed: archive.org, CC0
- Gebetsruf Moazzam Mirza: archive.org, Public Domain Mark

## Version

Die Versionen stehen in `index.html` in der Liste `VERSIONEN` (neueste zuerst) und erscheinen unter Einstellungen → Über die App. Bei jeder Änderung an der App dort einen Eintrag ergänzen (1.1, 1.2, …).
