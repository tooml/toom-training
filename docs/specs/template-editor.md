# Templates in der App erstellen

Scheibe 7: Ein Template lässt sich in der App anlegen und bearbeiten, ohne JSON-Datei. Grundlage sind `docs/concept.md` und `training-plans.md`.

## Was

- Unter Pläne legt „+ Neu“ ein Template an: Name, Kurzbeschreibung, Wochen, Trainings und Übungen mit Sätzen.
- Jedes Template lässt sich bearbeiten, auch ein importiertes.
- Ein Template lässt sich kopieren, um daraus ein ähnliches zu machen.
- Fehlt eine Übung, wird sie beim Auswählen mit Name und Art angelegt.
- Gestartet wird ein Plan daraus wie bisher.

## Warum

Pläne entstehen bisher nur aus einer JSON-Datei. Das ist am Handy unpraktisch und macht jede kleine Änderung mühsam.

## Grenzen

- Bearbeitet werden nur Templates. Ein laufender Plan behält seine Kopie.
- Noch nicht in der App einstellbar sind Aufwärmsätze, Übungen im Wechsel, Ziele, Hinweise, „später“-Werte, Prozent vom Topsatz, Körpergewicht, Startwert plus oder minus einer Zahl, Höhe, „je Seite“, Testversuche, Anleitungs-Link, Ersatzübungen, Gewichtsschritt und Wochennamen. Sie kommen in einer späteren Scheibe dazu.
- Enthält ein importiertes Template solche Angaben, zeigt der Editor sie an und lässt sie unverändert. Löschen lassen sie sich nur mit ihrer Satzgruppe oder Übung.
- Keine eigene Übungsverwaltung: Übungen umbenennen oder löschen geht noch nicht.
- Kein Export von Templates.
- Das JSON-Format bleibt bei Version 1.

## Layout

Das Aussehen beschreibt `docs/design.md`.

**Pläne**

- Unten „+ Neu“ und „Importieren“.
- Ohne Template steht dort „Noch kein Template. Lege eins an oder importiere eine Datei.“

**Neues Template**

- Name, Kurzbeschreibung, Anzahl der Wochen (vorbelegt mit 4) und Trainings pro Woche (vorbelegt mit 2), die Zahlen mit Minus und Plus.
- Unten „Weiter“ und „Abbrechen“. „Weiter“ öffnet den Editor mit leeren Trainings „Tag 1“, „Tag 2“ und so weiter.

**Editor**

- Oben klein „Template bearbeiten“, darunter der Name und „Woche 1 von 4“ mit Pfeilen. Name und Kurzbeschreibung lassen sich ändern.
- Je Training eine Karte: Name, rechts „+ Übung“, darunter je Übung eine Zeile mit Kurzvorgabe wie in der Template-Ansicht. Ein Tipp auf die Zeile öffnet die Übung, ein Tipp auf den Namen des Trainings erlaubt Umbenennen und Löschen.
- Darunter „Woche löschen“.
- Darunter „Änderungen gelten für“ mit „Alle Wochen“ und „Nur diese Woche“.
- Unten „Speichern“ und „Abbrechen“.

**Übung wählen**

- Suchfeld, darunter alle Übungen der App nach Name.
- Ganz unten „Neue Übung“: Name und Art (Gewicht × Wiederholungen, nur Wiederholungen, Strecke, Abhaken, Zeit halten).
- Die Wahl öffnet direkt die Übung im Template.

**Übung im Template**

- Oben der Name der Übung, darunter die Karte „Sätze“ mit einem Block je Satzgruppe und „+ Satzgruppe“. Eine neue Gruppe übernimmt die Werte der vorigen. Eine neue Übung beginnt mit einem normalen Satz ohne Wiederholungen und ohne Gewicht und 2 Minuten Pause.
- Angaben bei Gewicht × Wiederholungen: Art (Normal, Topsatz, Danach), Sätze, Wiederholungen, Gewicht, Reserve (RIR). Bei den anderen Arten stehen dort nur die Angaben, die es für sie gibt. Jede Satzgruppe ist ein Block mit beschrifteten Feldern, weil fünf Spalten im Hochformat zu schmal wären.
- Wiederholungen: Zahl, Bereich oder „so viele wie möglich“.
- Gewicht: ohne Vorgabe, feste kg oder Prozent vom 1RM. Für Prozent gibt es ein Feld „Bezug“, vorbelegt mit dem 1RM dieser Übung. Auch ein 1RM einer anderen Übung ist wählbar. Den Wert selbst fragt die App wie bisher beim Start.
- Darunter die Pause in Schritten von 15 Sekunden.
- „Nach oben“, „Nach unten“ und „Übung entfernen“.
- Unten „Übernehmen“ und „Abbrechen“.

**Template ansehen**

- Zusätzlich „Bearbeiten“ und „Kopieren“. Die Kopie heißt „<Name> (Kopie)“ und öffnet sich im Editor.

## Regeln

- **Alle Wochen:** Die Änderung gilt in jeder Woche für dasselbe Training (nach Reihenfolge) und dieselbe Übung darin. Hinzufügen, Entfernen und Verschieben gelten genauso. Wochen, in denen es dieses Training oder diese Übung nicht gibt, bleiben unverändert.
- **Übernommen wird nur, was geändert wurde.** Wer die Pause ändert, ändert nicht die Sätze. Die Sätze gelten dabei als eine Angabe.
- **Vorbelegt** ist „Alle Wochen“, wenn alle Wochen gleich sind, sonst „Nur diese Woche“.
- **Wochen und Trainings:** Ihre Anzahl wird unter „Neues Template“ festgelegt. Im Editor lassen sich welche löschen, aber keine hinzufügen.
- **Startwerte** entstehen von selbst, sobald eine Übung Prozent vom 1RM nutzt, z. B. „Kniebeuge 1RM“, und verschwinden, wenn nichts im Template sie mehr nutzt.
- **1RM dieser Übung:** Es gilt zuerst der Startwert, den die Übung im Template schon für Prozent nutzt, dann einer mit passender ID oder passendem Namen, sonst entsteht ein neuer.
- **Wechsel:** Wird eine von zwei Übungen im Wechsel entfernt, wird die andere zur normalen Übung. Die App weist vorher darauf hin. Beim Verschieben wandern beide zusammen.
- **Neue Übungen** kommen erst mit „Speichern“ in die App. Hat eine gewählte Übung Ersatzübungen, kommen sie mit in die Übungsliste des Templates.
- **Entwurf:** Er beginnt mit „Weiter“, „Bearbeiten“ oder „Kopieren“. Ungespeichertes bleibt auf dem Handy, auch wenn die App geschlossen wird. Unter Pläne steht dann „Entwurf fortsetzen“. Es gibt höchstens einen Entwurf, und er wird nicht bei GitHub gesichert.
- **Offene Übung:** Auch Eingaben, die noch nicht übernommen sind, gehören zum Entwurf. „Entwurf fortsetzen“ öffnet die Übung wieder damit. Wer mit der Zurück-Taste zum Editor geht, wählt dort „Fortsetzen“ oder „Verwerfen“, bevor es weitergeht. Vor dem Verwerfen fragt die App nach.
- **Prüfung:** Gespeichert wird nur, was auch ein Import annehmen würde.
- **Zurück-Taste** führt eine Seite zurück. Der Entwurf bleibt dabei erhalten.

## Sonderfälle

| Fall | Verhalten |
| --- | --- |
| Name oder Kurzbeschreibung fehlt, Training ohne Übung, Wert fehlt | „Speichern“ nennt die Stelle, z. B. „Woche 2, Tag 1: keine Übung“. Der Entwurf bleibt. |
| Eine Zahl ist nicht lesbar oder nicht erlaubt | „Übernehmen“ markiert das Feld. |
| „Alle Wochen“ würde abweichende Sätze überschreiben | Die App fragt vorher und nennt die betroffenen Wochen. |
| „Abbrechen“ mit Änderungen | Die App fragt, ob der Entwurf verworfen werden soll. |
| „+ Neu“, „Bearbeiten“ oder „Kopieren“, obwohl ein Entwurf offen ist | Die App fragt „Entwurf fortsetzen“ oder „Verwerfen“. |
| Neue Übung heißt wie eine vorhandene | Die App weist darauf hin und bietet die vorhandene an. |
| Template hat einen laufenden Plan | Speichern geht. Ein Satz sagt, dass der Plan unverändert bleibt. |
| Letzte Woche oder letztes Training einer Woche löschen | Geht nicht, der Knopf ist inaktiv. |
| Eine Woche hat weniger Trainings als die anderen | Erlaubt, durch Löschen mit „Nur diese Woche“ oder durch einen Import. |
| Template mit einem Entwurf wird gelöscht oder durch einen Import ersetzt | Der Entwurf bleibt. Beim Speichern entsteht das Template neu oder ersetzt das vorhandene, nach Rückfrage. |
| Kein Internet | Alles funktioniert, nur das Hochladen wird nachgeholt. |

## Fertig, wenn …

Geprüft wird in der installierten App auf einem echten Android-Handy, auch im Flugmodus.

- [ ] Ein Template mit 4 Wochen, 2 Trainings und 5 Übungen je Training entsteht ganz ohne Datei.
- [ ] Eine neue Übung lässt sich dabei anlegen und in einem zweiten Template wieder auswählen.
- [ ] Aus dem Template startet ein Plan, und die Gewichte stimmen mit von Hand gerechneten überein.
- [ ] Eine Änderung für alle Wochen steht in jeder Woche, eine für nur diese Woche nur dort.
- [ ] Ein importiertes Template behält nach einer kleinen Änderung alle anderen Angaben, auch Aufwärmsätze und Wechsel.
- [ ] Ein laufender Plan ist nach dem Bearbeiten seines Templates unverändert.
- [ ] Nach dem Schließen der App mitten in der Eingabe lässt sich der Entwurf fortsetzen.
- [ ] Ein unvollständiges Template wird mit verständlicher Stelle abgelehnt.
- [ ] Nach dem Wiederherstellen von GitHub sind das Template und die neue Übung da.
- [ ] Alle Seiten sind im Hoch- und Querformat gut lesbar und bedienbar.
- [ ] Im öffentlichen Repo steht kein echter Trainingsplan und kein echter Wert.
