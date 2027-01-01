# Test: Ordnerzugriff

Scheibe 2 klärt auf einem echten Android-Handy, ob die App einen lokalen Ordner dauerhaft lesen und beschreiben kann.

> **Abgeschlossen:** Der Zugriff muss nach jedem Start neu erlaubt werden. Das ist im Alltag zu umständlich, deshalb ersetzt ihn Scheibe 4 durch GitHub, siehe `github-backup.md`. Die offenen Punkte unten entfallen.

## Was

- Unter Mehr lässt sich ein Ordner auf dem Handy auswählen.
- Die App schreibt eine Testdatei mit erfundenem Inhalt in diesen Ordner und liest sie wieder.
- Sie merkt sich den Ordner und findet ihn nach einem Neustart wieder.
- Das Ergebnis wird in dieser Spezifikation festgehalten, auch wenn es negativ ausfällt.

## Warum

Später sollen Vorlagen für Pläne, Fortschritte und Einstellungen der App als Dateien in einem Ordner auf dem Handy liegen. Ob Chrome auf Android das zuverlässig erlaubt, ist nicht eindeutig dokumentiert. Das soll feststehen, bevor Trainingsfunktionen darauf aufbauen.

## Grenzen

- Nur ein Test. Die Bedienelemente fallen wieder weg, sobald eine spätere Scheibe den Ordner richtig nutzt.
- Keine Vorlagen, Fortschritte oder Einstellungen und kein Dateiformat dafür.
- Nur lokale Ordner, keine Ordner eines Cloud-Anbieters.
- Kein Ersatzweg. Klappt der Zugriff nicht, wird er in einer eigenen Spezifikation geklärt.
- Ob der Ordner der einzige Speicherort wird oder eine Kopie der Daten in der App, entscheidet sich erst nach dem Ergebnis.
- Was bei einem Abbruch mitten im Schreiben passiert, prüft die Scheibe, die echte Daten schreibt.
- Die App liest und schreibt nur ihre Testdatei. Andere Dateien im Ordner fasst sie nicht an.
- Nichts verlässt das Gerät.

## Ablauf

- Unter Mehr steht statt „Hier ist noch nichts.“ der Abschnitt „Ordner-Test“. Die Version bleibt darunter stehen.
- Ohne Ordner gibt es nur den Knopf „Ordner wählen“. Er öffnet die Auswahl von Android.
- Mit Ordner steht dort dessen Name. Dazu kommen die Knöpfe „Testdatei schreiben“, „Testdatei lesen“ und „Anderen Ordner wählen“.
- Schreiben legt `toom-training-test.json` mit einem erfundenen Text und der aktuellen Uhrzeit an oder ersetzt sie.
- Lesen zeigt Text und Uhrzeit aus der Datei.
- Nach jeder Aktion steht darunter, ob sie geklappt hat. Bei einem Fehler steht dort auch die technische Meldung des Browsers.
- Beim Öffnen von Mehr zeigt die App, ob die Erlaubnis für den gemerkten Ordner noch gilt. Gilt sie nicht mehr, gibt es den Knopf „Zugriff erlauben“.

## Sonderfälle

| Fall | Verhalten |
| --- | --- |
| Der Browser kann keine Ordner öffnen | Statt der Knöpfe steht dort: „Dieser Browser kann keine Ordner öffnen.“ |
| Auswahl wird abgebrochen | Alles bleibt, wie es war. Keine Fehlermeldung. |
| Android oder Chrome sperrt den gewählten Ordner | Die Auswahl bleibt beim bisherigen Stand. Ein anderer Ordner lässt sich wählen. |
| Erlaubnis wird abgelehnt | Die App meldet es und bietet „Zugriff erlauben“ weiter an. |
| Ordner wurde gelöscht oder umbenannt | Schreiben und Lesen melden einen Fehler. Ein anderer Ordner lässt sich wählen. |
| Testdatei fehlt beim Lesen | Die App meldet: „Keine Testdatei gefunden.“ |
| Websitedaten in Chrome gelöscht | Der Ordner ist vergessen und muss neu gewählt werden. Die Datei bleibt liegen. |

## Fertig, wenn …

Geprüft wird in der installierten App auf einem echten Android-Handy. Jeder Punkt bekommt ein Ergebnis: geht, geht mit Einschränkung oder geht nicht. Auch „geht nicht“ schließt die Scheibe ab, wenn es am Browser liegt und nicht an der App.

- [x] Ein lokaler Ordner lässt sich auswählen. **Geht.**
- [x] Die Testdatei wird geschrieben und ist in einer Dateien-App am Handy zu sehen. **Geht.**
- [x] Erneutes Schreiben ersetzt die Datei, ohne eine zweite anzulegen. **Geht.**
- [x] Die App liest den geschriebenen Inhalt. **Geht.**
- [x] Die App liest den neuen Inhalt, nachdem die Datei außerhalb der App geändert wurde. **Geht.**
- [x] Schreiben und Lesen klappen im Flugmodus. **Geht.**
- [x] Nach dem Schließen der App ist der Ordner noch bekannt. Festgehalten ist, ob die Erlaubnis noch gilt. **Geht mit Einschränkung:** Der Ordner ist bekannt, der Zugriff muss neu erlaubt werden.
- [x] Dasselbe ist nach einem Neustart des Handys geprüft. **Geht mit derselben Einschränkung.**
- [ ] Dasselbe ist nach einem Update der App geprüft.

## Ergebnis

Lesen und Schreiben klappt, solange die App offen ist. Nach jedem Neuladen und jedem neuen Start muss der Zugriff aber von Hand erlaubt werden.

- **Ursache:** Chrome merkt sich die Erlaubnis für Ordner auf Android nicht. Im [Quelltext von Chromium](https://chromium.googlesource.com/chromium/src/+/main/chrome/browser/file_system_access/chrome_file_system_access_permission_context.cc) ist das als noch nicht umgesetzt vermerkt (Stand 2027-01-01). Die App kann das nicht umgehen.
- **Andere Browser:** In einem anderen Browser auf Chromium-Basis ging der Ordnerzugriff nicht. Das ist hinnehmbar, Ziel ist Chrome.
- **Android- und Chrome-Version:** noch offen.

**Empfehlung:** Die App speichert jede Änderung in sich selbst und zusätzlich im Ordner. In der App geht das immer, auch ohne Erlaubnis. Für den Ordner genügt ein Tipp nach jedem Start. So bleiben die Daten erhalten, auch wenn in Chrome alles gelöscht wird. Die Einzelheiten stehen in `storage.md`.
