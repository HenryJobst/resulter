# Designsystem: Resulter

> **Deutsch** · [English](DESIGN.md)

Die verbindlichen Werte (Farben, Schriften, Radien, Abstände, Bauteile) stehen im Kopfbereich von [DESIGN.md](DESIGN.md).

## Überblick

**Leitbild: „Der Aushang im Ziel“**

Man tritt an den Aushang, um einen Namen, einen Platz, eine Zeit zu finden. Die Ergebnisliste steht an erster Stelle: nüchtern, schnell lesbar, Schmuck nur am Rand. Weißes Papier (nachts dunkles Schiefergrau), dunkle Schrift, dünne Linien und ein Orange, das zeigt, wo man handeln oder hinschauen soll.

Eine Serifenschrift für Seitenüberschriften gibt dem Aushang einen gedruckten Vereinscharakter; alle Daten und Bedienelemente stehen in Manrope. Ansichten für Läuferinnen, Läufer und Veranstalter teilen diese Sprache und unterscheiden sich in Dichte und Werkzeugen.

**Merkmale:**
- Tabellen und Listen tragen die Seite.
- Ein Akzent, Orange, sparsam eingesetzt.
- Flache Flächen, getrennt durch Linien und Tonstufen.
- Heller und dunkler Modus sind gleichwertig und folgen der Systemeinstellung.

Diese Datei beschreibt das Ziel. Wo der ausgelieferte Code abweicht, steht **Heutiger Code**.

## Farben

Neutrales Papier und Tinte mit einem einzigen warmen Akzent.

- **Flag Orange** (`flag-orange`): Akzent für Symbole, Rahmen, Tönungen und Fokus.
- **Flag Orange Ink** (`flag-orange-ink`): orange Flächen mit weißer Schrift und orange Schrift auf hellem Grund (etwa 5,2:1).
- **Flag Orange Night** (`flag-orange-night`): Primärfarbe im dunklen Modus, mit dunkler Schrift darauf.
- **Paper, Paper Shade, Paper Band**: Seite, Seitenleiste und Fußzeile, gruppierte Bereiche.
- **Rule**: Trennlinien und Rahmen.
- **Ink, Ink Soft, Ink Faint**: Text erster, zweiter und dritter Ordnung.
- **Night, Night Deep, Night Ink**: Seite, Seitenleiste und Fußzeile, Text im dunklen Modus.
- **Highlight Bright und Light**: die per Deep-Link angesprungene Tabellenzeile, erst kräftig, dann abklingend. Im dunklen Modus `#f59e0b` und `#854d0e`.

Statusfarben (Erfolg, Warnung, Gefahr, Info) kommen aus den Severities von OpenVue Lara.

**Regel Weiß auf Orange:** Weiße Schrift steht nur auf Flag Orange Ink, nie auf Flag Orange (etwa 2,8:1, verfehlt WCAG AA).

**Heutiger Code:** Das OpenVue-Preset setzt die Primärfarbe auf `orange-500` mit weißer Kontrastschrift. Aktiver Menüpunkt und primäre Buttons verletzen damit die Regel. Das App-CSS nutzt die Grautöne „gray“ von Tailwind, die OpenVue-Flächen „slate“.

## Typografie

Überschriften in **Fraunces**, Text und Beschriftungen in **Manrope**, beide lokal über Fontsource eingebunden.

- **Headline** (700, 1,875rem): `h1` und `h2`.
- **Title** (600, 1,25rem): Überschriften von Panels und Gruppen.
- **Body** (400, 1rem): Text und Tabellenzellen.
- **Label** (600, 0,875rem): Tabellenköpfe, Formularbeschriftungen. 0,75rem für kleine Zusatzangaben.

**Regel Serife nur für Überschriften:** Fraunces nur für `h1` und `h2`; Namen, Zeiten, Bedienelemente und Beschriftungen in Manrope.

Urkundenschriften gehören zur Urkunde, nicht zur Oberfläche.

## Aufbau

Fixierte Kopfleiste, einklappbare Seitenleiste für Administratoren, flexible Hauptspalte mit 48px Innenabstand (auf Handys 16px seitlich), Fußzeile. Unter 1024px wird die Kopfnavigation zum mobilen Menü. Umbruchpunkte sind die Tailwind-Vorgaben (640, 768, 1024, 1280px). Abstandsstufen: 8, 12, 16, 24px. Dashboard-Karten in ein, zwei oder drei Spalten.

## Tiefe

Flach. Tiefe entsteht durch Linien und die Stufen von Paper zu Paper Band. Schatten bleiben Overlays vorbehalten (Dialoge, Dropdowns, Toasts, Menüs).

**Regel Ruhige Fläche:** Beim Überfahren hebt sich nichts an und nichts wächst; es ändern sich Tönung oder Rahmenfarbe.

**Heutiger Code:** Karten und Panels haben weiche Schatten, die beim Überfahren stärker werden, `.p-button:hover` vergrößert auf 1,05, das Dashboard-Symbol auf 1,1.

## Formen

Sanft gerundet: Bedienelemente 6px, Panels 8px, Karten 12px. Pillenform für den aktiven Menüpunkt und Zähler. Nur der Kopfbereich der Startseite nutzt 18px. Rahmen sind 1px.

## Bauteile

- **Buttons:** schlicht und ruhig. OpenVue `Button`, 6px Radius, Beschriftung in 600. Primär gefüllt orange; sekundär und Textvarianten neutral; Löschaktionen mit `severity="danger"`. Reine Symbolbuttons sind rund und brauchen ein `aria-label`.
- **Navigation:** Textpunkte mit PrimeIcons-Symbol, aktiver Punkt als gefüllte orange Pille. Die Kopfleiste ist durchscheinend mit 8px Unschärfe. Die Seitenleiste führt die Stammdaten unter einer kleinen Überschrift in Großbuchstaben.
- **Karten und Panels:** weiß, dünner Rahmen. Der Panel-Kopf nennt den Lauf und trägt rechts die Analyse-Aktionen.
- **Tabellen:** das prägende Bauteil. OpenVue `DataTable` mit halbfetten Köpfen in 0,875rem, getrennten und gestreiften Zeilen, 5 % Orange beim Überfahren und der Deep-Link-Markierung.
- **Eingabefelder:** Vorgaben von OpenVue Lara mit 1px Rahmen, 6px Radius und Fokusring des Themes.
- **Dashboard-Kennzahl:** Beschriftung über großer Zahl, orange Symbol auf blassoranger Kachel. Anklickbare Kennzahlen sind per Tastatur bedienbar und zeigen einen 2px orangen Fokusrahmen.

## Gebote und Verbote

**Tu:**
- Ergebnisliste zuerst, Schmuck an den Rand.
- `flag-orange-ink` überall dort, wo weiße Schrift auf Orange steht.
- Jede neue Fläche für hell und dunkel festlegen.
- Aus OpenVue-Bauteilen und Tailwind-Klassen bauen.
- Sichtbaren Fokus erhalten und `prefers-reduced-motion` beachten.

**Lass:**
- Keine weiße Schrift auf `flag-orange`.
- Kein Vergrößern oder Anheben beim Überfahren.
- Keine Daten oder Bedienelemente in Fraunces.
- Keinen Status allein durch Farbe anzeigen.
