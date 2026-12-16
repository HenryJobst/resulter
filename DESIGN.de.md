# Designsystem: Resulter

> **Deutsch** · [English](DESIGN.md)

## Überblick

**Leitbild: „Die ausgehängte Ergebnisliste“**

Man schlägt einen Namen, einen Platz, eine Zeit nach, Tage nach dem Lauf und in Ruhe. Die Ergebnisliste steht an erster Stelle: nüchtern, schnell lesbar, Schmuck nur am Rand. Weißes Papier (nachts dunkles Schiefergrau), dunkle Schrift, dünne Linien und ein Orange, das zeigt, wo man handeln oder hinschauen soll.

Eine Serifenschrift für Seitenüberschriften gibt der Liste einen gedruckten Vereinscharakter; alle Daten und Bedienelemente stehen in Manrope. Ansichten für Läuferinnen, Läufer und Veranstalter teilen diese Sprache und unterscheiden sich in Dichte und Werkzeugen.

**Merkmale:**
- Tabellen und Listen tragen die Seite.
- Ein Akzent, Orange, sparsam eingesetzt.
- Flache Flächen, getrennt durch Linien und Tonstufen.
- Heller und dunkler Modus sind gleichwertig und folgen der Systemeinstellung.

Diese Datei beschreibt das Ziel. Wo der ausgelieferte Code abweicht, steht **Heutiger Code**. Die maschinenlesbaren Werte stehen im Kopfbereich der englischen Fassung.

## Farben

Neutrales Papier und Tinte mit einem einzigen warmen Akzent.

### Primärfarbe
- **Flag Orange** (`flag-orange`): Akzent für Symbole, Rahmen, Tönungen und Fokus.
- **Flag Orange Ink** (`flag-orange-ink`): orange Flächen mit weißer Schrift und orange Schrift auf hellem Grund (etwa 5,2:1).
- **Flag Orange Night** (`flag-orange-night`): Primärfarbe im dunklen Modus, mit dunkler Schrift darauf.

### Neutralfarben
- **Paper, Paper Shade, Paper Band** (`paper`, `paper-shade`, `paper-band`): Seite, Seitenleiste und Fußzeile, gruppierte Bereiche.
- **Rule** (`rule`): Trennlinien und Rahmen.
- **Ink, Ink Soft, Ink Faint** (`ink`, `ink-soft`, `ink-faint`): Text erster, zweiter und dritter Ordnung.
- **Night, Night Deep, Night Ink** (`night`, `night-deep`, `night-ink`): Seite, Seitenleiste und Fußzeile, Text im dunklen Modus.

### Hervorhebung
- **Highlight Bright und Light** (`highlight-bright`, `highlight-light`): die per Deep-Link angesprungene Tabellenzeile, erst kräftig, dann abklingend. Im dunklen Modus `#f59e0b` und `#854d0e`.

Statusfarben (Erfolg, Warnung, Gefahr, Info) kommen aus den Severities von OpenVue Lara.

### Benannte Regeln
**Regel Weiß auf Orange.** Weiße Schrift steht nur auf Flag Orange Ink, nie auf Flag Orange (etwa 2,8:1, verfehlt WCAG AA).

**Heutiger Code:** Das OpenVue-Preset setzt die Primärfarbe auf `orange-500` mit weißer Kontrastschrift. Aktiver Menüpunkt und primäre Buttons verletzen damit die Regel. Das App-CSS nutzt die Grautöne „gray“ von Tailwind, die OpenVue-Flächen „slate“.

## Typografie

**Überschriftenschrift:** Fraunces (mit Times New Roman)
**Text- und Beschriftungsschrift:** Manrope (mit system-ui)

Beide sind lokal über Fontsource eingebunden.

### Hierarchie
- **Headline** (700, 1,875rem): Seiten- und Abschnittsüberschriften, `h1` und `h2`.
- **Title** (600, 1,25rem): Überschriften von Panels und Gruppen.
- **Body** (400, 1rem): Text und Tabellenzellen.
- **Label** (600, 0,875rem): Tabellenköpfe, Formularbeschriftungen. 0,75rem für kleine Zusatzangaben.

### Benannte Regeln
**Regel Serife nur für Überschriften.** Fraunces nur für `h1` und `h2`; Namen, Zeiten, Bedienelemente und Beschriftungen in Manrope.

Urkundenschriften gehören zur Urkunde, nicht zur Oberfläche.

## Aufbau

Fixierte Kopfleiste, einklappbare Seitenleiste für Administratoren, flexible Hauptspalte mit 48px Innenabstand (auf Handys 16px seitlich), Fußzeile. Unter 1024px wird die Kopfnavigation zum mobilen Menü. Umbruchpunkte sind die Tailwind-Vorgaben (640, 768, 1024, 1280px). Abstandsstufen: 8, 12, 16, 24px. Dashboard-Karten in ein, zwei oder drei Spalten.

## Höhe und Tiefe

Flach. Tiefe entsteht durch Linien und die Stufen von Paper zu Paper Band. Schatten bleiben Overlays vorbehalten (Dialoge, Dropdowns, Toasts, Menüs).

### Benannte Regeln
**Regel Ruhige Fläche.** Beim Überfahren hebt sich nichts an und nichts wächst; es ändern sich Tönung oder Rahmenfarbe.

**Heutiger Code:** Karten und Panels haben weiche Schatten, die beim Überfahren stärker werden, `.p-button:hover` vergrößert auf 1,05, das Dashboard-Symbol auf 1,1.

## Formen

Sanft gerundet: Bedienelemente 6px, Panels 8px, Karten 12px. Pillenform für den aktiven Menüpunkt und Zähler. Nur der Kopfbereich der Startseite nutzt 18px. Rahmen sind 1px.

## Bauteile

### Buttons
Schlicht und ruhig. OpenVue `Button`, 6px Radius, Beschriftung in 600. Primär gefüllt orange; sekundär und Textvarianten neutral; Löschaktionen mit `severity="danger"`. Reine Symbolbuttons sind rund und brauchen ein `aria-label`.

### Navigation
Textpunkte mit PrimeIcons-Symbol. Der aktive Punkt ist eine gefüllte orange Pille. Die Kopfleiste ist durchscheinendes Papier mit 8px Unschärfe. Die Seitenleiste führt die Stammdaten unter einer kleinen Überschrift in Großbuchstaben.

### Karten und Panels
Weiß, dünner Rahmen, 12px (Karten) oder 8px (Panels). Der Panel-Kopf nennt den Lauf und trägt rechts die Analyse-Aktionen.

### Tabellen
Das prägende Bauteil. OpenVue `DataTable`: halbfette Köpfe in 0,875rem, durch Linien getrennte und gestreifte Zeilen, 5 % Orange beim Überfahren und die Deep-Link-Markierung.

### Eingabefelder
Vorgaben von OpenVue Lara: 1px Rahmen, 6px Radius, Fokusring des Themes.

### Dashboard-Kennzahl
Beschriftung über großer Zahl, mit orangem Symbol auf blassoranger Kachel. Anklickbare Kennzahlen sind per Tastatur bedienbar und zeigen einen 2px orangen Fokusrahmen.

## Gebote und Verbote

### Tu:
- **Setze** die Ergebnisliste an die erste Stelle und Schmuck an den Rand.
- **Nutze** `flag-orange-ink` überall dort, wo weiße Schrift auf Orange steht.
- **Lege** jede neue Fläche für hell und dunkel fest.
- **Baue** aus OpenVue-Bauteilen und Tailwind-Klassen.
- **Erhalte** den sichtbaren Fokus und beachte `prefers-reduced-motion`.

### Lass:
- **Keine** weiße Schrift auf `flag-orange`.
- **Kein** Vergrößern oder Anheben beim Überfahren.
- **Keine** Daten oder Bedienelemente in Fraunces.
- **Keinen** Status allein durch Farbe anzeigen.
