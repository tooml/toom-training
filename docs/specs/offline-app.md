# Installierbare Offline-App

Scheibe 1 liefert eine leere Web-App, die sich am Handy installieren lässt und danach ohne Internet startet.

## Was

- Die App wird über GitHub Pages veröffentlicht und lässt sich von dort auf dem Startbildschirm installieren.
- Sie öffnet sich mit eigenem Symbol und Namen im eigenen Fenster, ohne Adressleiste.
- Nach dem ersten vollständigen Laden startet sie auch ohne Internet.
- Neue Versionen kommen von selbst, ohne Neuinstallation.
- Sie zeigt vier leere Bereiche: Heute, Pläne, Fortschritt, Mehr.

## Warum

Trainiert wird auch ohne Empfang, und die App ist nur für den privaten Gebrauch. Installation, Offline-Start und Updates sollen auf einem echten Handy funktionieren, bevor Trainingsfunktionen darauf aufbauen.

## Grenzen

- Keine Trainingsfunktionen, keine Beispieldaten und keine Einstellungen.
- Noch keine Speicherung, kein Ordnerzugriff, kein Import oder Export. Der Ordnerzugriff wird in einer eigenen Scheibe früh getestet.
- Dass Daten ein Update überstehen, prüft die erste Scheibe, die etwas speichert.
- App und Code sind öffentlich sichtbar. Persönliche Daten, Trainingspläne und Exporte kommen deshalb nie ins Repo und nie auf die Webseite.
- Die Seite bittet Suchmaschinen mit `noindex`, sie nicht aufzunehmen.
- Kein Konto, keine Auswertung der Nutzung und keine Verbindung zu fremden Servern. Die App lädt nur ihre eigenen Dateien. Einzige Ausnahme ist ab Scheibe 4 die Sicherung im eigenen privaten GitHub-Repo, siehe `github-backup.md`.
- Ziel ist Android mit Chrome. Am PC muss die App nur benutzbar sein.
- Nur Deutsch.

## Layout

Das Aussehen beschreibt `docs/design.md`.

- Auf schmaleren und breiteren Bildschirmen wird nichts abgeschnitten.
- Oben steht der Name des Bereichs als Hauptüberschrift, darunter in allen vier Bereichen der Satz „Hier ist noch nichts.“ Unter Mehr ersetzt ihn ab Scheibe 3 der Testeintrag, siehe `storage.md`.
- Die Leiste enthält Heute, Pläne, Fortschritt und Mehr.
- Beim Start ist Heute offen. Ab Scheibe 3 erscheint davor der Zugriffs-Bildschirm, wenn mit dem Ordner etwas zu tun ist, siehe `storage.md`. Mit Scheibe 4 fällt er wieder weg.
- Unter Mehr steht zusätzlich die Version der App, damit sich Updates prüfen lassen. Sie besteht aus Datum und Kurz-Hash des Commits, z. B. „2026-12-31 · a1b2c3d“.

## Sonderfälle

| Fall | Verhalten |
| --- | --- |
| Allererster Aufruf ohne Internet | Geht nicht. Einmal online öffnen ist Voraussetzung. |
| Internet fällt während der Nutzung aus | Die App läuft ohne Fehlermeldung weiter. |
| Neue Version ist verfügbar | Sie lädt im Hintergrund und gilt ab einem späteren Start. Die laufende App lädt nie von selbst neu. |
| Update bricht ab | Die bisherige Version startet weiter, auch offline. |
| App wird nur im Browser geöffnet | Sie funktioniert genauso, auch ohne Installation. |
| Websitedaten in Chrome gelöscht | Die App muss einmal online geöffnet werden und startet danach wieder offline. |
| Zurück-Taste am Handy | Aus einem anderen Bereich führt sie immer direkt zu Heute, auch nach mehreren Wechseln. Von Heute aus verlässt sie die App. |
| Seite wird im Browser neu geladen | Der offene Bereich bleibt offen. Ein neuer Start öffnet Heute. |

## Fertig, wenn …

Geprüft wird auf einem echten Android-Handy.

- [x] Die App lässt sich installieren und erscheint mit Symbol und Name auf dem Startbildschirm.
- [x] Sie öffnet sich ohne Adressleiste.
- [x] Im Flugmodus startet sie, nachdem sie ganz geschlossen war.
- [x] Im Flugmodus startet sie auch nach einem Neustart des Handys.
- [x] Alle vier Bereiche lassen sich im Flugmodus öffnen und sehen aus wie unter Layout beschrieben.
- [x] Nach einer neuen Veröffentlichung zeigt Mehr bei einem späteren Start die neue Version, ohne Neuinstallation.
- [x] Die App ruft keine fremden Server auf.
- [x] Im Repo stehen keine persönlichen Daten.

## Name und Symbol

- Die App heißt „Toom Training“. So steht es auch unter dem Symbol.
- Das Symbol ist ein schlichtes „T“ in #7fd6d4 auf #16191e, darunter eine kleine Langhantel mit Gewichten in #eef4f7.
