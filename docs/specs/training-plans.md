# Trainingspläne

Scheibe 5 und 6: Die App importiert ein Trainings-Template, zeigt es an und macht daraus einen Plan mit konkreten Gewichten. Grundlage sind die Entscheidungen in `docs/concept.md`.

## Was

**Scheibe 5, Template importieren und ansehen**

- Unter Pläne lässt sich eine Template-Datei (JSON) vom Handy importieren. Die App prüft sie und zeigt vor dem Speichern, was darin steht.
- Gespeicherte Templates stehen in einer Übersicht und lassen sich Woche für Woche ansehen.
- Ein Template lässt sich löschen.

**Scheibe 6, Plan starten**

- Aus einem Template wird mit Startdatum, Trainingstagen und eigenen Werten (z. B. 1RM) ein Plan.
- Der Plan zeigt für jedes Training die ausgerechneten Gewichte und Wiederholungen.
- Die eigenen Werte lassen sich später ändern, und der Plan lässt sich beenden und wieder fortsetzen.

Scheibe 6 beginnt erst, wenn Scheibe 5 am Handy abgenommen ist.

## Warum

Jedes Trainingsschema soll möglich sein, ohne die App zu ändern. Deshalb steht es vollständig im Template und nicht im Code. Die Trainings-Scheibe danach braucht einen Plan, in dem schon steht, was heute dran ist.

## Grenzen

- Noch kein Training: nichts abhaken, keine Pause, Heute bleibt leer.
- Kein Bearbeiten und kein Neuanlegen von Templates in der App. Das kommt mit Scheibe 7, siehe `template-editor.md`.
- Keine Übungsverwaltung. Übungen kommen nur mit dem Template in die App.
- Keine Steigerung und keine Vorschläge. Das Template enthält dafür noch keine Regeln, sie kommen mit der Scheibe für Regeln dazu.
- Noch kein Export von Plänen.
- Es läuft höchstens ein Plan gleichzeitig.
- Echte Templates kommen nie ins öffentliche Repo. Beispiele und Testdaten sind erfunden.

## Was ein Template enthält

Das genaue JSON-Format steht in `docs/template-format.md`, ein erfundenes Beispiel, das jede Vorgabe einmal nutzt, in `docs/examples/template.json`. Es hat eine Versionsnummer.

- **Template:** feste ID, Name, Kurzbeschreibung, Ziele, Werte für den Start, Übungen und alle Wochen.
- **Ziele:** Bezeichnung und Zielwert, z. B. „Kniebeuge, 1 × 100 kg“.
- **Werte für den Start:** Name und Einheit, z. B. „Kniebeuge 1RM, kg“. Ein Wert kann als „später“ markiert sein, wenn er erst im Training gefunden wird, auf Wunsch mit Richtwert. Eigene Werte stehen nie in der Datei.
- **Wochen:** Jede ist einzeln ausgeschrieben, auf Wunsch mit Namen, z. B. „leicht“. Laufzeit und Trainings pro Woche bestimmt das Template, auch unterschiedlich je Woche.
- **Training:** Name und Übungen in fester Reihenfolge. Zwei Übungen können als Wechsel zusammengehören.
- **Übung im Training:** Aufwärmsätze, Arbeitssätze, Pause und auf Wunsch ein Hinweis, z. B. warum sie so geplant ist. Aufwärmsätze sind markiert.
- **Sätze:** normal, Topsatz, Satz nach dem Topsatz oder Testversuch.
- **Übungen:** feste ID, Name, Art und auf Wunsch Gewichtsschritt, Anleitungs-Link und Ersatzübungen. Arten sind Gewicht × Wiederholungen, nur Wiederholungen (auf Wunsch mit Höhe), Strecke (mit Gewicht), Abhaken (auf Wunsch mit Dauer) und Zeit halten. Link und Ersatzübungen werden gespeichert, aber erst im Training angezeigt.

Vorgaben für einen Satz:

| Vorgabe | Möglich ist |
| --- | --- |
| Gewicht | Prozent von einem Startwert, Startwert plus oder minus kg, feste kg, Prozent vom Topsatz, ohne Vorgabe |
| Körpergewicht | ohne Zusatz, festes Zusatzgewicht oder Zusatzgewicht als Startwert plus oder minus kg |
| Aufwärmgewicht | wie Gewicht, dazu Prozent vom ersten Arbeitsgewicht der Übung |
| Wiederholungen | feste Zahl, Bereich, so viele wie möglich oder Startwert plus oder minus eine Zahl, auf Wunsch je Seite |
| Reserve (RIR) | Zahl oder Bereich, auch zusätzlich zum Gewicht |
| Statt Wiederholungen | Zeit oder Strecke, auf Wunsch je Seite |

## Gewichte berechnen

- Gerundet wird auf den nächsten Gewichtsschritt der Übung. Ohne Angabe sind das 2,5 kg. Genau in der Mitte wird aufgerundet. Feste kg werden nicht gerundet, sie erscheinen wie in der Datei.
- Beispiel: 77 % von 110 kg sind 84,7 kg, der Plan zeigt 85 kg.
- „Prozent vom Topsatz“ rechnet mit dem gerundeten Gewicht des letzten Topsatzes davor in derselben Übung. Steht dieses Gewicht noch nicht fest, zeigt der Plan nur die Vorgabe, z. B. „90 % vom Topsatz“.
- Ein berechnetes Gewicht ist mindestens ein Gewichtsschritt, berechnete Wiederholungen sind mindestens 1.
- Das Zusatzgewicht wird nie kleiner als 0. Der Plan zeigt dann „ohne Zusatzgewicht“.
- Fehlt ein „später“-Wert, zeigt der Plan „Startgewicht finden“, bei Wiederholungen „Startwert finden“, und den Richtwert, falls es einen gibt. Ist das Gewicht ein Prozentwert davon, zeigt er nur die Vorgabe, z. B. „70 % von Kniebeuge 1RM“, weil der Richtwert für den vollen Wert gilt.
- Gleiche Werte ergeben immer dasselbe Ergebnis.

## Layout

Das Aussehen beschreibt `docs/design.md`.

**Pläne**

- Zuerst „Meine Pläne“ (ab Scheibe 6), darunter „Templates“, ganz unten der Knopf „Importieren“.
- Der laufende Plan ist die hervorgehobene Karte: Name, Marke „Läuft“, Startdatum, „Woche 1 von 6“ und ein Balken je Woche.
- Beendete Pläne sind normale Karten zum Antippen mit der Marke „Abgeschlossen“.
- Templates sind als Vorlage dargestellt: Name, Laufzeit, Kurzbeschreibung, ein kleiner Balken je Woche und ab Scheibe 6 rechts „Starten“. Ein Tipp auf die Karte öffnet das Template.
- Ist noch nichts da, steht dort „Noch kein Template. Importiere eine Datei.“

**Template importieren**

- Oben Dateiname und Überschrift, darunter das Ergebnis der Prüfung, Wochen, Trainings pro Woche, die Übungen je Trainingstag der ersten Woche, die Zahl der neuen Übungen und die Werte, die beim Start gefragt werden.
- Unten „Speichern“ und „Abbrechen“. Bei Fehlern gibt es nur „Andere Datei“ und „Abbrechen“.

**Template ansehen**

- Oben der Name und die Ziele, darunter „Woche 1 von 6“ mit Pfeilen zum Blättern.
- Je Training eine Karte mit Übungen und Kurzvorgabe, z. B. „Kniebeuge, Top 82 %, danach 3 × 5 mit 77 %“. Ein Tipp auf die Übung zeigt alle Sätze, Pause und Hinweis.
- Ganz unten „Template löschen“.

**Plan starten**

- Startdatum (vorbelegt mit heute), Trainingstage von Mo bis So zum Antippen und je Startwert ein Feld. Die Trainingstage sind freiwillig, ihre Anzahl ist frei.
- Darunter der Satz „Das Template bleibt unverändert.“, unten „Plan starten“.

**Plan**

- Oben Stand und Name, dazu Startdatum und Trainingstage, z. B. „Seit 4. Januar 2027 · Mo, Mi, Fr“. Darunter je Woche eine Zeile mit einem Feld pro Training. Das nächste offene Training ist hervorgehoben.
- Ein Tipp auf ein Training zeigt darunter seine Übungen mit ausgerechneten Werten.
- Unten „Grundlagen ändern“ und als leiser Knopf „Plan beenden“ mit Rückfrage. Bei einem beendeten Plan steht dort stattdessen „Plan fortsetzen“.

**Grundlagen ändern**

- Je Startwert minus, Wert und plus, in Schritten von 2,5 kg oder 1 Wiederholung. Der Wert lässt sich auch eintippen, dann auch feiner.
- Eine Vorschau zeigt für das nächste Training die Gewichte vorher und nachher.
- Unten „Übernehmen“ und „Abbrechen“.

## Regeln

- Der Plan enthält eine eigene Kopie des Templates und der Übungen, wie sie beim Start in der App stehen. Was später mit dem Template passiert, ändert ihn nicht.
- Der Plan folgt der Reihenfolge der Trainings, nicht dem Kalender. Startdatum und Trainingstage dienen nur der Orientierung, nichts verfällt.
- Ein beendeter Plan lässt sich fortsetzen. Er läuft dann mit demselben Stand, Startdatum und denselben Startwerten weiter, und sein Enddatum entfällt.
- Geänderte Startwerte gelten für alle noch nicht erledigten Trainings. Frühere Werte bleiben mit Datum gespeichert.
- Die Zurück-Taste führt von einer Unterseite zur Seite davor, erst danach zu Heute.
- Templates, Übungen und Pläne werden sofort in der App gespeichert und wie in `github-backup.md` gesichert, in derselben Datei. Der Testeintrag unter Mehr fällt mit Scheibe 5 weg.
- Ob alles gespeichert ist, steht unter Mehr bei „Sicherung“. Klappt das Speichern beim Import nicht, sagt es die Import-Seite.
- Die Auswahl „Welcher Stand gilt?“ nennt je Stand die Zahl der Templates und Übungen, ab Scheibe 6 auch der Pläne.

## Sonderfälle

| Fall | Verhalten |
| --- | --- |
| Datei ist kein JSON oder kein Template | Die App sagt es und speichert nichts. |
| Angabe fehlt, ist falsch oder der App unbekannt | Die App nennt die Stelle, z. B. „Woche 3, Tag 2, Kniebeuge: Wiederholungen fehlen“. Gespeichert wird nur ein fehlerfreies Template. |
| „Prozent vom Topsatz“ ohne Topsatz davor in derselben Übung | Die App nennt die Stelle und speichert nichts. |
| Template braucht eine neuere App-Version | Die App bittet um ein Update und speichert nichts. |
| Ein Template mit derselben ID ist schon da | Die App fragt „Ersetzen“ oder „Abbrechen“. Pläne bleiben, wie sie sind. |
| Übung ist schon bekannt | Sie bleibt unverändert, auch wenn Name oder Link in der Datei anders sind. Die App weist darauf hin. Zum Korrigieren bekommt die Übung in der Datei eine neue ID. |
| Bekannte Übung hat in der Datei eine andere Art | Die App meldet den Widerspruch und speichert nichts. |
| Template wird gelöscht | Pläne daraus und alle Übungen bleiben. |
| Startwert fehlt oder ist keine positive Zahl | Die App markiert das Feld. Nur „später“-Werte dürfen leer bleiben. 0 ist erlaubt, wenn der Startwert nur als Zusatzgewicht dient. |
| Kommazahlen | Komma und Punkt gelten beide, angezeigt wird ein Komma. |
| Beim Start läuft schon ein Plan | Die App fragt, ob sie ihn beenden und den neuen starten soll. |
| Plan wird beendet | Er bleibt als „Abgeschlossen“ sichtbar und lässt sich später fortsetzen. |
| Beim Fortsetzen läuft schon ein anderer Plan | Die App fragt, ob sie ihn beenden und diesen fortsetzen soll. |
| App wird beim Import oder Start geschlossen | Es entsteht kein halbes Template und kein halber Plan. |
| Die Sicherung enthält nur den alten Testeintrag | Sie lässt sich weiter lesen. Die App startet ohne Templates und Pläne. |
| Eine ältere App-Version findet eine Sicherung mit Templates | Sie ändert nichts und bittet um ein Update. |
| Kein Internet | Alles funktioniert, nur das Hochladen wird nachgeholt. |

## Fertig, wenn …

Geprüft wird in der installierten App auf einem echten Android-Handy, mit dem erfundenen Beispiel und einem echten Template, das nur auf dem Handy liegt.

**Scheibe 5**

- [x] Ein Template vom Handy lässt sich importieren, auch im Flugmodus.
- [x] Alle Wochen zeigen genau das, was in der Datei steht.
- [x] Eine fehlerhafte Datei wird mit verständlicher Stelle abgelehnt, und nichts ändert sich.
- [x] Derselbe Import ein zweites Mal fragt nach und verdoppelt nichts.
- [x] Ein gelöschtes Template ist auch nach einem Neustart weg.
- [x] Nach dem Löschen aller Websitedaten und neuem Verbinden sind Templates und Übungen wieder da.
- [x] Das Format ist im Repo beschrieben, das Beispiel nutzt jede Vorgabe einmal.

**Scheibe 6**

- [x] Aus einem Template entsteht ein Plan mit Startdatum, Trainingstagen und eigenen Werten.
- [x] Die Gewichte stimmen in mehreren Wochen mit von Hand gerechneten überein.
- [x] Ein geänderter Startwert ändert die offenen Trainings. Das Template bleibt gleich.
- [x] Ein leerer „später“-Wert verhindert den Start nicht und lässt sich nachtragen.
- [x] Ein beendeter Plan bleibt sichtbar, und ein neuer lässt sich starten.
- [ ] Ein beendeter Plan lässt sich mit demselben Stand, Startdatum und denselben Startwerten fortsetzen. Läuft ein anderer, fragt die App vorher und beendet ihn.
- [x] Nach einem Neustart und nach dem Wiederherstellen von GitHub ist der Plan unverändert da.

**Beide**

- [x] Alle Seiten sind im Hoch- und Querformat gut lesbar und bedienbar.
- [x] Im öffentlichen Repo steht kein echter Trainingsplan und kein echter Wert.
