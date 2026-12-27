# Gebetszeiten Hamburg

Anzeigetafel mit den Gebetszeiten der IVWP-Moschee Hamburg.

- `index.html` ist die App (läuft komplett im Browser).
- `ivwp.json` enthält die Zeiten von ivwp.de. Die GitHub Action `.github/workflows/ivwp.yml` holt sie jede Nacht ab ca. 00:20 Uhr (mehrere Versuche, falls ivwp.de nicht antwortet).
- Fehlt der heutige Tag in `ivwp.json`, berechnet die App die Zeiten selbst (auf IVWP abgestimmt).

Manuell abrufen: Reiter **Actions** → „IVWP-Gebetszeiten abrufen“ → **Run workflow**.

## Gebete lernen

- `lernen.js`: Ablauf der fünf Pflichtgebete je Rechtsschule und Lernziel, Figur und Wiedergabe.
- `teilwaschung.js`: Schritte und eigene Zeichnungen für das Popup „Teilwaschung“ (je Rechtsschule, Quellen am Dateianfang, eigener Punkt neben „Vor dem Gebet“).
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

## Sprachen

Deutsch ist die Vorlage, der deutsche Text ist zugleich der Schlüssel. Umschalten: Einstellungen → Sonstiges. Ohne eigene Wahl gilt die Sprache des Geräts, sonst Deutsch.

- `sprache.js`: Auswahl und die Funktion `T('Deutscher Text')`. Jeder sichtbare Text im Code steht in `T('…')`, feste Texte in `index.html` werden beim Start übersetzt.
- `sprachen/en.js`, `fr.js`, `tr.js`, `ar.js`: die Übersetzungen. Türkisch hat eine eigene Umschrift je Vers und Formel. Auf Arabisch entfallen Umschrift und Bedeutung der Gebetstexte.
- `node scripts/pruefe-sprachen.mjs` zeigt nach jeder Änderung, welche Übersetzungen fehlen. Fehlende Texte erscheinen in der App auf Deutsch.

## Version

Die Versionen stehen in `index.html` in der Liste `VERSIONEN` (neueste zuerst) und erscheinen unter Einstellungen → Über die App. Bei jeder Änderung an der App dort einen Eintrag ergänzen (1.1, 1.2, …).

## Aufrufe zählen

Die App kann mit Zustimmung ihre Aufrufe je Gerät zählen (zufällige UUID, abwählbar unter Einstellungen → Sonstiges). Der Zähldienst liegt in `zaehler/` (Cloudflare Worker mit D1-Datenbank).

1. Zähldienst einrichten: [Deploy to Cloudflare](https://deploy.workers.cloudflare.com/?url=https://github.com/Peter-Wirth/gebetszeiten/tree/main/zaehler). Als `SCHLUESSEL` ein langes, zufälliges Passwort eintragen und nirgends im Repo speichern.
2. Adresse des Dienstes in `index.html` bei `ZURL` eintragen und einen Eintrag in `VERSIONEN` ergänzen. Solange `ZURL` leer ist, zählt und fragt die App nicht.
3. `zaehler/zahlen-nach-onedrive.ps1` legt die Liste täglich als `gebetszeiten-aufrufe.csv` in einen OneDrive-Ordner (Anleitung am Anfang der Datei).
