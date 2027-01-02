# Design

Gilt für alle Seiten der App. Was auf einer einzelnen Seite zu sehen ist, steht in ihrer Spezifikation. Braucht eine Seite bewusst etwas anderes, steht die Ausnahme dort, mit Grund.

## Grundsätze

- Nur dunkle Darstellung. Gestaltet für das Handy im Hochformat, etwa 390 × 844 Pixel.
- Der Inhalt hat Vorrang. Überschriften und Knöpfe nehmen nur so viel Platz wie nötig.
- Alles zum Antippen ist mindestens 48 px hoch.
- Erst Vorhandenes wiederverwenden. Neue Farben, Schriftgrößen oder Knopfarten nur nach Rückfrage, dann zuerst hier eintragen.

## Farben

| Zweck | Farbe |
| --- | --- |
| Hintergrund | #16191e |
| Fläche: Leiste, Karten, Felder, Knöpfe, Dialoge | #252930 |
| Überschrift und wichtiger Text | #eef4f7 |
| Text | #d1d7e0 |
| Nebentext, Rand von Eingabefeldern | #aaaeb6 |
| Linien, gestrichelte Ränder, leere Balken | #4a5260 |
| Akzent: Rand, Markierung, Fokus | #7fd6d4 |
| Ausgewählt | #214957 |
| Verlauf des Hauptknopfs, von oben nach unten | #3f8192 nach #214957 |
| Verlauf der hervorgehobenen Karte, von oben nach unten | #214957 nach #252930 |
| Fehler | #f0a08c |

Der Akzent hebt nur einzelne Stellen hervor und füllt keine großen Flächen. Farbe steht nie allein: Ein Fehler hat immer auch einen Text, eine Auswahl auch einen Rand, fette Schrift oder geöffneten Inhalt.

## Schrift

Bricolage Grotesque, in der App enthalten. Zeilenhöhe 1,45, bei Überschriften 1,05 bis 1,2.

| Verwendung | Größe | Schnitt |
| --- | --- | --- |
| Hauptüberschrift, eine je Seite | 28 px, im Querformat 24 px | sehr fett (800), schmal (75 %) |
| Abschnitt, Frage im Dialog, Name auf der hervorgehobenen Karte | 22 px | fett (700) |
| Name auf einer Karte | 20 px | fett (700) |
| Text, Felder, alle Knöpfe außer den leisen | 17 px | normal, Hauptknopf fett |
| Nebentext, Leiste, leise Knöpfe, kleine Auswahlfelder | 15 px | normal, aktiv fett |

Keine Schrift ist kleiner als 15 px. Keine Überschrift ist so groß wie die Hauptüberschrift oder größer. Lange Namen brechen um und werden nicht abgeschnitten.

## Knöpfe

Alle Knöpfe sind 48 px hoch, auch im Querformat. Nur bei langem Text werden sie höher.

| Art | Wofür | Aussehen |
| --- | --- | --- |
| Hauptknopf | Der wichtigste Schritt, höchstens einer je Seite, z. B. „Speichern“ | ganz rund, Verlauf, Text in #eef4f7, fett, ohne Rand |
| Normaler Knopf | Weitere Schritte, z. B. „+ Neu“, „Importieren“ | Ecken 10 px, Fläche #252930, 1 px Rand in der Akzentfarbe |
| Leiser Knopf | Abbrechen, Löschen, Trennen | nur Text in Nebentext-Farbe, 15 px, ohne Fläche und Rand |

- Der Hauptknopf ist nur so breit wie sein Text plus 24 px links und rechts, mindestens 140 px, nie so breit wie die Seite. Er steht rechts, auch wenn er allein steht.
- Hauptknopf und leiser Knopf, z. B. „Speichern“ und „Abbrechen“, stehen als Paar nebeneinander am rechten Rand: links der leise Knopf, rechts der Hauptknopf. Das gilt im Hoch- und Querformat und auch für einen normalen mit einem leisen Knopf, z. B. „Grundlagen ändern“ und „Plan beenden“.
- In Dialogen mit zwei Knöpfen ist es genauso: links „Abbrechen“, rechts der bestätigende Knopf. Bei drei Knöpfen stehen alle untereinander, „Abbrechen“ zuletzt.
- Beschriftungen sind kurz, ein bis zwei Wörter, damit Paare auch auf 360 px breiten Handys passen. Passt ein Paar trotzdem nicht, rückt „Abbrechen“ unter den anderen Knopf. Text in Knöpfen wird nie abgeschnitten.
- Gleichrangige Knöpfe wie „+ Neu“ und „Importieren“ stehen nebeneinander und teilen sich die Breite.
- Abstand zwischen Knöpfen 12 px.
- Inaktive Knöpfe sind blasser und bleiben sichtbar.
- Löschen und Verwerfen fragen immer in einem Dialog nach.

## Karten und Dialoge

| Art | Aussehen |
| --- | --- |
| Karte | Fläche #252930, Ecken 10 px, innen 12 px oben und unten, 16 px seitlich |
| Karte zum Antippen | wie Karte, Ecken 16 px |
| Hervorgehobene Karte, höchstens eine je Seite | Verlauf, Ecken 16 px, innen 20 px oben und unten, 16 px seitlich |
| Vorlage, z. B. ein Template | ohne Fläche, 2 px gestrichelter Rand in #4a5260, Ecken 16 px |
| Dialog | Fläche #252930, Ecken 16 px, höchstens 420 px breit, Seite dahinter abgedunkelt |

Zeilen in einer Karte trennt eine 1 px dünne Linie in #4a5260. Karten haben keinen Schatten.

## Felder und Auswahl

- Eingabefeld: 48 px hoch, Fläche #252930, 1 px Rand in Nebentext-Farbe, Ecken 10 px, Beschriftung darüber.
- Fehler: 2 px Rand in der Fehlerfarbe, darunter ein kurzer Satz, was fehlt.
- Zahlen mit Minus und Plus: Knöpfe links und rechts, der Wert mittig dazwischen.
- Auswahlfelder, z. B. Wochentage: 48 px hoch, Ecken 10 px. Ausgewählt in #214957 mit Rand in der Akzentfarbe und fett.
- Auswahlliste, z. B. Art oder Bezug: geschlossen wie ein Eingabefeld, rechts ein Pfeil in der Akzentfarbe.
- Aufgeklappte Auswahlliste: Fläche #252930, 1 px Rand in Nebentext-Farbe, Ecken 10 px. Einträge 48 px hoch, getrennt durch eine 1 px dünne Linie in #4a5260. Ausgewählt in #214957, fett und mit Haken in der Akzentfarbe. Kann der Browser das nicht, öffnet sich seine eigene Liste.
- Blättern: runde Pfeile mit 48 px links und rechts, dazwischen der Text.
- Fokus bei Bedienung mit Tastatur: 2 px Umriss in der Akzentfarbe.

## Abstände

- Rand der Seite: seitlich mindestens 20 px, oben und unten 20 px, im Querformat oben und unten 12 px.
- Zwischen Elementen 12 px, zwischen eng Zusammengehörigem 4 bis 8 px, vor einem neuen Abschnitt etwa 28 px.
- Der Inhalt ist höchstens 560 px breit und mittig, am Handy im Querformat 760 px.

## Leiste

- Unten fest, 68 px hoch, im Querformat 48 px, Fläche #252930, nur Text.
- Der aktive Bereich ist fett in #eef4f7 und hat darüber einen Strich in der Akzentfarbe, 24 × 3 px. Die anderen stehen in Nebentext-Farbe.

## Handy im Querformat

Gilt bei Querformat und höchstens 500 px Höhe. Kleiner werden nur Leiste, Hauptüberschrift und der Rand oben und unten. Knöpfe, Felder und übrige Schrift behalten ihre Größe. Alles bleibt lesbar und bedienbar, nichts wird abgeschnitten.
