# Konzept

Kurzfassung der getroffenen Entscheidungen für Toom Training. Sie gelten für alle Spezifikationen und werden nicht neu aufgerollt. Widerspricht eine Spezifikation dem Konzept oder fehlt hier etwas, erst fragen. Wie gebaut wird, steht in `CLAUDE.md`, was gerade gebaut wird, in `docs/specs/`.

## Ziel und Grundsätze

- Eine App fürs Android-Handy, nur für den eigenen Gebrauch, um Trainingspläne durchzuführen und auszuwerten. Der PC ist die Ausnahme.
- Am wichtigsten sind einfaches Eintragen und sichtbarer Fortschritt.
- Die App läuft offline. Keine KI entscheidet live.
- Gleiche Daten ergeben immer die gleiche Entscheidung, und jede wird erklärt.
- Jedes Trainingsschema ist möglich, z. B. Topsatz, Reserve (RIR), Prozent vom 1RM oder Körpergewicht mit Zusatzgewicht. Es steht im Template, nicht im Code.
- Nichts wird beschönigt: Ausgelassenes und Zusätzliches bleibt sichtbar.

## Templates und Pläne

- Templates werden als JSON importiert oder in der App angelegt und bearbeitet. Beim Start entsteht daraus ein Plan mit einer eigenen Kopie. Das Template wird dabei nie verändert.
- Ein Template läuft über mehrere Wochen mit wechselnden Vorgaben. Jede Woche ist einzeln ausgeschrieben. Laufzeit und Trainings pro Woche legt das Template fest.
- Werte wie das 1RM haben im Template ein Feld und werden beim Start ausgefüllt. Sie bleiben änderbar und wirken nur auf künftige Trainings.
- Der Plan folgt der Reihenfolge der Trainings, nicht dem Kalender.
- Es läuft immer nur ein Plan gleichzeitig. Ein beendeter Plan lässt sich fortsetzen.
- Eine Übersicht zeigt Templates und Pläne mit Stand und Startdatum. Laufende und abgeschlossene Pläne lassen sich ansehen und exportieren.
- Soll und Ist sind getrennt: Geplantes wird nie überschrieben.

## Übungen

- Jede Übung hat eine feste ID, auf Wunsch einen Anleitungs-Link und Ersatzübungen. Eigene Übungen lassen sich anlegen.
- Das Template bringt seine Übungen mit. Bekannte bleiben beim Import unverändert.

| Art | Eingabe |
| --- | --- |
| Gewicht × Wiederholungen | beides |
| Nur Wiederholungen | Wiederholungen, auf Wunsch auch eine Höhe |
| Strecke | Gewicht und Strecke |
| Abhaken | erledigt |
| Zeit halten | Zielzeit mit Uhr, Sekunden änderbar |

## Training

- Aufwärmsätze sind markiert, änderbar und zählen nicht zur Auswertung.
- Sätze können frei bleiben („nicht gemacht“) oder ergänzt werden („zusätzlich“).
- Je Übung oder Training gibt es einen Status (Schmerz, keine Zeit, schlechter Tag) und eine Notiz.
- Erledigte Sätze lassen sich auch Tage später korrigieren.
- Bei Übungen im Wechsel springt die App nach jedem Satz zur anderen.
- In einer Testwoche gelten Versuche als „geschafft“ oder „nicht geschafft“, daraus folgt das neue 1RM.
- „+ Übung“ fügt eine spontane Zusatzübung hinzu.
- Die Pause läuft ohne Ton, der Bildschirm bleibt an.

## Steigerung und Regeln

| Die App ändert selbst (begründet, rückgängig machbar) | Die App schlägt nur vor |
| --- | --- |
| Gewichte aus dem 1RM berechnen | Gewicht senken oder leichtere Woche |
| Kleine Steigerungen innerhalb der Grenzen im Template | Übung ersetzen, z. B. bei Schmerz |
| Gewicht halten, wenn Wiederholungen fehlen | 1RM neu festlegen |
| | Sätze oder Wochen hinzufügen oder streichen |

- „Keine Zeit“ gilt nicht als Schwäche: Gewicht halten.
- „Schmerz“: keine Steigerung, Ersatzübung anbieten.
- Nach längerer Pause schlägt die App vor, leichter einzusteigen oder eine Woche zu wiederholen.
- Ein schlechter Tag ist kein Trend. Bei zu wenig Daten sagt die App das.
- Regeln liegen als JSON vor, mit Quelle, Gültigkeitsbereich und Stärke des Belegs und klarer Rangfolge bei Widersprüchen.
- Vor dem echten Einsatz werden sie mit simulierten Sportlern getestet.

## Fortschritt

- Ziele des Plans mit Start, aktuell und Ziel.
- Je Übung eine Kurve über alle Pläne. Antippen zeigt die Sätze hinter jedem Punkt.
- Vergleich mit dem letzten Plan, nur bei derselben Übung.
- Ein Satz Klartext je Übung: steigt, steht oder zu wenig Daten.
- Das Körpergewicht wird nur grob in den Einstellungen geführt, für Übungen mit Körpergewicht.

## Daten

- Alles ist JSON mit Versionsnummer: Einstellungen, Übungen, Templates und je Plan, was geplant war, was trainiert wurde und was die App warum entschieden hat.
- Gespeichert wird nach jedem Satz in der App, auch offline. Danach sichert sie von selbst in ein eigenes privates GitHub-Repo, siehe `docs/specs/github-backup.md`.
- Zusätzlich gibt es einen Export mit Datum und einen Import. Der Import warnt, wenn der Stand auf dem Handy neuer ist.
- Jede importierte Datei wird geprüft, bevor sie übernommen wird.
- Bis Version 1.0 müssen alte Daten nicht ins neue Format überführt werden. Passen gespeicherte Templates oder Pläne nicht mehr, werden sie gelöscht. Ab 1.0 werden sie immer überführt.
- Echte Pläne, Trainingsdaten und persönliche Werte kommen nie ins öffentliche Repo.

## Noch offen

Eigene Spezifikationen brauchen noch: Training durchführen, Regeln und Steigerung, Fortschritt, Export und Import (auch von Templates), Einstellungen.

Von Scheibe 7 (`docs/specs/template-editor.md`) bleiben offen:

- Übungen verwalten: umbenennen, löschen, Anleitungs-Link, Ersatzübungen und Gewichtsschritt.
- Im Editor: Aufwärmsätze, Übungen im Wechsel, Ziele, Hinweise, „später“-Werte, Prozent vom Topsatz, Körpergewicht, Startwert plus oder minus einer Zahl, Höhe, „je Seite“, Testversuche und Wochennamen.
