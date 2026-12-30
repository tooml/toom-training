# Installierbare Offline-App

Scheibe 1 liefert eine leere Android-App, die per USB-Kabel aufs Handy kommt und immer ohne Internet startet.

## Was

- Die App ist eine Android-App (APK). Sie wird vom PC per USB-Kabel installiert und aktualisiert.
- Sie hat keine Webadresse und steht in keinem App-Store.
- Sie öffnet sich mit eigenem Symbol und Namen im eigenen Fenster.
- Sie braucht nie Internet, auch nicht beim ersten Start.
- Sie zeigt vier leere Bereiche: Heute, Pläne, Fortschritt, Mehr.

## Warum

Trainiert wird auch ohne Empfang, und die App ist nur für den privaten Gebrauch. Installation, Offline-Start und Updates sollen auf einem echten Handy funktionieren, bevor Trainingsfunktionen darauf aufbauen.

## Grenzen

- Keine Trainingsfunktionen, keine Beispieldaten und keine Einstellungen.
- Noch keine Speicherung, kein Ordnerzugriff, kein Import oder Export. Der Ordnerzugriff wird in einer eigenen Scheibe früh getestet.
- Dass Daten ein Update überstehen, prüft die erste Scheibe, die etwas speichert.
- Kein Konto, keine Auswertung der Nutzung und keine Verbindung ins Internet.
- Kein Hosting, kein App-Store und keine automatischen Updates.
- Ziel ist nur Android. Eine Version für den PC gehört nicht dazu.
- Jede Version wird mit demselben Schlüssel signiert. Der Schlüssel und sein Passwort kommen nie ins Repo und werden an einem zweiten Ort gesichert.
- Nur dunkle Darstellung, nur Deutsch.

## Layout

- Hochformat, gestaltet für etwa 390 × 844 Pixel. Auf schmaleren und breiteren Bildschirmen wird nichts abgeschnitten.
- Oben steht der Name des Bereichs als große Überschrift, darunter ein kurzer Satz, dass hier noch nichts ist.
- Unten liegt eine feste Leiste mit Heute, Pläne, Fortschritt und Mehr. Der aktive Bereich ist markiert.
- Beim Start ist Heute offen.
- Unter Mehr steht zusätzlich die Version der App, damit sich Updates prüfen lassen.
- Schrift: Bricolage Grotesque, in der App enthalten. Überschrift 44 px, sehr fett und schmal.
- Farben: Hintergrund #16191e, Leiste #252930, Überschrift #eef4f7, Text #d1d7e0, Nebentext #aaaeb6, Akzent #7fd6d4.
- Leiste: 68 px hoch, nur Text. Der aktive Bereich ist fett und hat darüber einen kurzen Strich in der Akzentfarbe.

## Sonderfälle

| Fall | Verhalten |
| --- | --- |
| Erster Start ohne Internet | Die App startet ganz normal. |
| Neue Version wird installiert | Sie ersetzt die alte, ohne dass die App vorher gelöscht wird. |
| Installation bricht ab | Die bisherige Version bleibt und startet weiter. |
| Neue Version ist mit einem anderen Schlüssel signiert | Android lehnt sie ab. Dann hilft nur Löschen und neu Installieren, dabei gehen Daten in der App verloren. |
| Zurück-Taste am Handy | Aus einem anderen Bereich führt sie zu Heute, von Heute aus verlässt sie die App. |

## Fertig, wenn …

Geprüft wird auf einem echten Android-Handy.

- [ ] Die App lässt sich per USB-Kabel installieren und erscheint mit Symbol und Name auf dem Handy.
- [ ] Im Flugmodus startet sie direkt nach der ersten Installation.
- [ ] Im Flugmodus startet sie auch nach einem Neustart des Handys.
- [ ] Alle vier Bereiche lassen sich im Flugmodus öffnen und sehen aus wie unter Layout beschrieben.
- [ ] Eine neue Version lässt sich über die alte installieren, ohne die App zu löschen. Mehr zeigt danach die neue Versionsnummer.
- [ ] Die App stellt keine Verbindung ins Internet her.
- [ ] Der Signaturschlüssel ist an einem zweiten Ort gesichert und nicht im Repo.

## Name

- Die App heißt „Toom Training“. So steht es auch unter dem Symbol.
