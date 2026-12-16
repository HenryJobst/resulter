# Produkt

> **Deutsch** · [English](PRODUCT.md)

## Plattform

web

## Nutzer

Zwei Hauptzielgruppen mit eigenen Aufgaben, die getrennt bedient werden:

- **Läuferinnen und Läufer** schlagen Ergebnislisten, Cup-Stände und Splitzeit-Analysen nach und laden ihre Urkunden herunter.
- **Veranstalter** von Orientierungslauf-Wettkämpfen importieren Ergebnisdateien, pflegen Stammdaten (Organisationen, Personen, Medien), berechnen Cup-Punkte und gestalten Urkunden.

## Zweck des Produkts

Resulter veröffentlicht Ergebnisse von Orientierungslauf-Wettkämpfen an einem Ort: detaillierte Ergebnislisten, regionale Cup-Wertungen, Splitzeit-Analysen und Urkunden, die die Teilnehmenden selbst herunterladen. Vom Veranstalter gestaltete Urkunden zum Download sparen Papier bei Siegerehrungen.

## Positionierung

Ein Ort für Orientierungslauf-Ergebnisse, der regionale Cup-Ranglisten, erweiterte Splitzeit-Analysen und vom Veranstalter gestaltete Urkunden zum Download für alle Teilnehmenden verbindet.

## Nutzungskontext

- Ergebnisse stehen erst Tage nach dem Wettkampf online, niemand liest sie am Ziel. Besucher kommen wegen eines Wettkampfs oder wegen eines Cups; keines von beiden hat Vorrang.
- Veranstalter importieren Ergebnisdateien im Format IOF XML, veröffentlichen dann die Ergebnisse, berechnen Cup-Punkte und schalten den Urkunden-Download je Wettkampf frei.
- Regionale Cups und Ranglisten: Nebel-Cup, Kristall-Cup und Nord-Ost-Rangliste.
- Anmeldung mit Rollen für die Verwaltungsfunktionen.

## Funktionen und Rahmenbedingungen

- Splitzeit-Analyse: Rangfolgen, mentale Belastbarkeit, Anomalieerkennung, Hängererkennung.
- Editor für Urkunden-Layouts mit den Modi Grafisch, Formular und JSON, Ausgabe als PDF.
- Oberfläche und Dokumentation zweisprachig (Deutsch und Englisch).
- Frontend: Vue 3, OpenVue, Tailwind.
- Später möglich, nicht zugesagt: verallgemeinerte Cups, empfohlene Bahnlängen.

## Verbindliche Markenvorgaben

- Der Name ist **Resulter**.

## Vorhandene Belege

- Benutzerhandbuch mit Screenshots der echten Oberfläche mit Beispieldaten: `docs/manual/`.
- Vorhandene Logo-Dateien: `frontend/src/assets/`.
- Keine Kundenstimmen, Nutzungszahlen oder Benchmarks; nichts davon erfinden.

## Produktprinzipien

1. Läuferinnen und Läufer sowie Veranstalter erhalten Oberflächen, die auf ihre jeweiligen Aufgaben zugeschnitten sind.
2. Ergebnisse, Wertungen, Analysen und Urkunden bleiben an einem Ort.
3. Digitale Selbstbedienung ersetzt Papier, wo es möglich ist.
4. Der Veranstalter bestimmt, wie seine Urkunde aussieht.

## Barrierefreiheit und Inklusion

- WCAG 2.2 AA ist verbindlich.
- Heller und dunkler Modus sind gleichwertig.
