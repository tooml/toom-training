# Sicherung bei GitHub

Scheibe 4: Die App speichert weiter jede Änderung sofort in sich selbst und lädt sie danach von selbst in ein privates GitHub-Repo hoch. Das ersetzt den Ordner aus Scheibe 3.

## Was

- Unter Mehr wird die Sicherung einmal eingerichtet: Repo und Token eintragen, fertig.
- Danach sichert die App im Hintergrund, ohne Frage und ohne Tipp.
- Ist die App leer, holt sie nach dem Einrichten alles aus dem Repo zurück.
- Gesichert wird weiter nur der Testeintrag unter Mehr. Ab Scheibe 5 ersetzen ihn Templates und Übungen, siehe `training-plans.md`.
- Der Ordnerzugriff und der Zugriffs-Bildschirm fallen weg.

## Warum

Chrome fragt auf Android nach jedem Start neu, ob die App in den Ordner schreiben darf, siehe `folder-access.md`. Das stört. Mit GitHub entfällt die Frage, und die Daten überstehen auch ein verlorenes Handy.

## Grenzen

- **Nicht verschlüsselt:** Die Daten liegen lesbar im privaten Repo. Lesen kann sie, wer Zugang zum GitHub-Konto oder zum Token hat, und technisch auch GitHub. Eine Verschlüsselung ist eine mögliche spätere Scheibe.
- Die App verbindet sich nur mit `api.github.com`, und nur wenn die Sicherung eingerichtet ist.
- Noch keine Fortschritte oder Einstellungen. Pläne kommen mit Scheibe 6 dazu, siehe `training-plans.md`.
- Kein Abgleich zwischen mehreren Geräten. Die App erkennt einen fremden Stand, führt aber nichts zusammen.
- Ältere Stände stehen im Verlauf des Repos. Die App zeigt sie nicht an.
- Was noch nicht hochgeladen ist, geht verloren, wenn genau dann die Daten in Chrome gelöscht werden.

## Einrichten

Vorbereitung bei GitHub, einmalig und von Hand:

- Ein eigenes privates Repo nur für die Sicherung, mit einer README angelegt. Nicht das Repo der App.
- Ein „Fine-grained“ Token, der nur auf dieses Repo zugreifen darf, mit dem Recht „Contents: Read and write“.
- Das Konto ist mit Zwei-Faktor-Anmeldung geschützt, und der Token liegt im Passwortmanager.

In der App:

- Unter Mehr steht der Abschnitt „Sicherung“ mit den Feldern „Repo“ (`konto/name`) und „Token“ und dem Knopf „Verbinden“.
- Die App prüft vor dem Speichern, ob das Repo erreichbar, privat und beschreibbar ist. Erst dann merkt sie sich die Angaben.
- Ist das Repo öffentlich, lehnt sie es ab. Dasselbe gilt für Token vom alten Typ, weil sie auf alle Repos zugreifen können.
- Danach stehen dort Repo, Zeitpunkt der letzten Sicherung und der Knopf „Verbindung trennen“. Er löscht den Token vom Handy. Die Daten in der App und im Repo bleiben.

## Umgang mit dem Token

- Er liegt nur im Speicher der App auf dem Handy. Dort könnten ihn auch andere Seiten unter derselben `github.io`-Adresse auslesen.
- Er steht nie in der Sicherung, in einer Meldung, in einer Adresse oder im Repo der App.
- Nach dem Verbinden zeigt die App ihn nicht mehr an.
- Neu eingetragen wird er nur nach dem Löschen der Websitedaten, nach einer Neuinstallation, auf einem neuen Handy oder wenn er nicht mehr gilt.

## Sichern

- Zuerst wird in der App gespeichert, dann hochgeladen. Trainieren geht immer, auch ohne Internet.
- Hochgeladen wird wenige Sekunden nach der letzten Änderung, damit nicht jeder Buchstabe einen eigenen Stand erzeugt. Beim Verlassen der App versucht sie es sofort.
- Was nicht geklappt hat, holt sie nach, sobald wieder Internet da ist, spätestens beim nächsten Start mit Internet. Bei geschlossener App lädt sie nichts hoch.
- Im Repo gibt es eine Datei, `toom-training-sicherung.json`. Jede Sicherung ist ein Commit mit neutralem Text ohne Trainingsdaten.
- Die App ersetzt nur den Stand, den sie kennt. Wurde die Datei inzwischen anders geändert, überschreibt sie nichts und fragt.
- Bei jedem Start mit Internet prüft sie vor dem ersten Hochladen, ob das Repo noch privat ist.

## Anzeige

- Unter dem Testeintrag steht, ob er schon in der App und bei GitHub gespeichert ist. Ab Scheibe 5 steht das im Abschnitt „Sicherung“.
- Fehlt nur kurz das Internet, stört die App nicht. „Sicherung ausstehend“ steht oben in jedem Bereich, wenn eine Änderung länger als einen Tag nicht hochgeladen ist oder etwas zu tun ist, z. B. ein neuer Token.
- Ist noch nichts eingerichtet, steht dort „Keine Sicherung eingerichtet“. Ein Tipp auf den Hinweis öffnet Mehr.

## Sonderfälle

| Fall | Verhalten |
| --- | --- |
| Websitedaten gelöscht, Neuinstallation oder neues Handy | Repo und Token einmal eintragen. Die App stellt den letzten Stand wieder her. |
| App ist leer, Repo hat noch keine Sicherung | Die App startet leer und legt die Sicherung bei der ersten Änderung an. |
| App hat Daten, und im Repo liegt ein fremder oder neuerer Stand | Die App zeigt beide Zeitpunkte und fragt, welcher gelten soll. Der andere bleibt im Verlauf oder wird vorher hochgeladen. |
| Kein Internet beim Einrichten | Die App meldet es und merkt sich nichts. |
| Token abgelaufen, gesperrt oder ohne Recht | Die App speichert weiter in sich selbst und bittet um einen neuen Token. |
| Repo nicht gefunden | Die App meldet, dass es das Repo nicht gibt oder der Token keinen Zugriff darauf hat. |
| Repo wurde öffentlich | Die App lädt nichts mehr hoch und sagt deutlich, warum. |
| GitHub ist gestört oder bremst | Die App wartet und versucht es später wieder. |
| Hochladen bricht ab | Die bisherige Sicherung bleibt heil. Die App prüft beim nächsten Versuch, was angekommen ist. |
| Sicherung ist größer als 1 MB | GitHub liefert den Inhalt erst auf eine zweite Anfrage. Die App stellt sie von selbst, das geht bis 100 MB. |
| Sicherung ist beschädigt oder unlesbar | Die App meldet es und überschreibt nichts ungefragt. Ältere Stände stehen im Verlauf des Repos. |
| Sicherung stammt von einer neueren App-Version | Die App ändert nichts und bittet, sie zu aktualisieren. |
| Update von Scheibe 3 | Der Eintrag in der App bleibt. Der Ordner wird vergessen, die Dateien darin bleiben liegen. |
| Die Daten in der App lassen sich beim Start nicht laden | Wie bisher: Die App ändert nichts und bietet „Erneut versuchen“ an. |

## Fertig, wenn …

Geprüft wird in der installierten App auf einem echten Android-Handy.

- [x] Nach dem Einrichten erscheint beim Öffnen, Ändern und Neustarten keine Frage mehr.
- [x] Eine Änderung steht ohne weiteren Handgriff im privaten Repo.
- [x] Eine Änderung im Flugmodus bleibt in der App und wird später nachgeholt.
- [x] Wird die App direkt nach einer Änderung beendet, geht die Änderung nicht verloren.
- [x] Nach dem Löschen aller Websitedaten ist der Testeintrag nach dem Verbinden wieder da.
- [x] Nach Deinstallation und Neuinstallation ist er auf demselben Weg wieder da.
- [x] Nach einem Neustart des Handys und nach einem Update der App ist die Verbindung noch eingerichtet.
- [x] Ein öffentliches Repo wird abgelehnt.
- [x] Mit einem gesperrten Token läuft die App weiter und bittet um einen neuen.
- [x] Die App verbindet sich mit keinem anderen Server als GitHub.
- [x] Im öffentlichen Repo stehen weder Token noch Name des privaten Repos.
