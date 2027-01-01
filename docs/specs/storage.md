# Speichern und Sichern

Scheibe 3: Die App speichert jede Änderung sofort in sich selbst und in einem Ordner auf dem Handy. Sie startet im Normalfall mit einem einzigen Tipp.

## Was

- Jede Änderung wird sofort in der App gespeichert und gleich danach in den Ordner geschrieben.
- Fehlt der Zugriff auf den Ordner, zeigt die App einen eigenen Bildschirm. Der gemerkte Ordner ist dort schon eingetragen, ein Tipp auf „Zugriff erlauben“ genügt.
- Ist die App leer, stellt sie alles aus dem Ordner wieder her.
- Gespeichert wird zunächst nur ein Testeintrag unter Mehr. Er ersetzt den Ordner-Test.

## Warum

Daten dürfen nicht verloren gehen, auch wenn in Chrome alles gelöscht oder die App aktualisiert wird. Das muss bewiesen sein, bevor echte Pläne und Fortschritte gespeichert werden. Chrome merkt sich die Erlaubnis für den Ordner auf Android nicht, siehe `folder-access.md`. Deshalb ist nach jedem Start ein Tipp nötig.

## Grenzen

- Noch keine Pläne, Fortschritte oder Einstellungen.
- Kein Abgleich zwischen mehreren Geräten.
- Geht das Handy verloren oder wird der Ordner gelöscht, hilft nur eine Kopie auf einem anderen Gerät. Die App erstellt sie nicht.
- Nichts verlässt das Gerät.

## Zugriffs-Bildschirm

- Er erscheint statt der vier Bereiche, sobald die App merkt, dass der Zugriff fehlt: beim Start, nach dem Neuladen und bei der Rückkehr in die App.
- **Ordner bekannt:** Name des Ordners und der große Knopf „Zugriff erlauben“, darunter klein „Anderen Ordner wählen“.
- **Kein Ordner bekannt:** nur der große Knopf „Ordner wählen“.
- Ganz unten steht „Ohne Sicherung weiter“. Damit bleibt die App auch dann benutzbar, wenn der Ordner gerade nicht geht. Das gilt bis zum nächsten Start.
- Nach erteiltem Zugriff öffnet sich sofort der Bereich, der vorher offen war, sonst Heute.

## Speichern

- Zuerst wird in der App gespeichert, dann im Ordner. Eine Eingabe geht auch dann nicht verloren, wenn der Zugriff gerade fehlt.
- Im Ordner wechselt die App zwischen zwei Sicherungsdateien. Bricht das Schreiben ab, bleibt die andere heil.
- Solange ohne Sicherung gearbeitet wird, steht oben in jedem Bereich „Sicherung ausstehend“. Ein Tipp darauf öffnet den Zugriffs-Bildschirm.
- Unter dem Testeintrag steht, ob er schon in der App und im Ordner gespeichert ist.
- Sobald der Zugriff wieder da ist, holt die App alles nach.

## Sonderfälle

| Fall | Verhalten |
| --- | --- |
| Websitedaten in Chrome gelöscht | Der Ordner wird einmal neu gewählt. Die App stellt die neueste heile Sicherung wieder her. |
| App ist leer, Ordner ist leer | Die App startet leer und legt die erste Sicherung an. |
| Ordner enthält einen neueren oder fremden Stand als die App | Die App überschreibt nichts von selbst. Sie zeigt beide Zeitpunkte und fragt, welcher Stand gelten soll. |
| Eine Sicherungsdatei ist beschädigt | Die App nimmt die andere. Sind beide beschädigt, meldet sie es und überschreibt sie nicht ungefragt. |
| Ordner wurde gelöscht oder umbenannt | Der Zugriffs-Bildschirm bittet, einen Ordner zu wählen. Die Daten in der App bleiben. |
| Erlaubnis wird abgelehnt | Der Zugriffs-Bildschirm bleibt stehen. „Ohne Sicherung weiter“ ist möglich. |
| Die Daten in der App lassen sich beim Start nicht laden | Die App ändert nichts, meldet den Fehler und bietet „Erneut versuchen“ an. |
| Der Browser kann keine Ordner öffnen | Die App läuft ohne Sicherung und sagt das deutlich. |
| Neue App-Version ändert den Aufbau der Daten | Die App sichert vorher den alten Stand. Ältere Sicherungen bleiben lesbar. |

## Fertig, wenn …

Geprüft wird in der installierten App auf einem echten Android-Handy.

- [ ] Nach dem Start genügt ein Tipp auf „Zugriff erlauben“, eine Rückfrage von Chrome ausgenommen.
- [ ] Eine Änderung steht ohne weiteren Handgriff in der App und im Ordner.
- [ ] Nach dem Löschen aller Websitedaten ist der Testeintrag nach der Ordnerwahl wieder da.
- [ ] Nach Deinstallation und Neuinstallation der App ist er auf demselben Weg wieder da.
- [ ] Nach einem Update der App ist er noch da.
- [ ] Ohne Zugriff bleibt die App benutzbar, und die Änderung wird später im Ordner nachgeholt.
- [ ] Wird die App direkt nach einer Änderung beendet, geht die Änderung nicht verloren.
- [ ] Eine beschädigte Sicherungsdatei verhindert die Wiederherstellung nicht.
- [ ] Alles klappt auch im Flugmodus.
