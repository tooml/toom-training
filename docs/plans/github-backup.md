# Plan: Scheibe 4, Sicherung bei GitHub

## Entschieden
- **Keine neuen Pakete:** Die App spricht mit `fetch` direkt mit der GitHub-API.
- **Modul:** Alles bleibt in `src/backup`. Speichern in der App, Stände, Vergleich und Auswahl-Bildschirm werden weiterverwendet.
- **Eine Datei:** `toom-training-sicherung.json` im Standard-Branch. GitHub ersetzt sie nur, wenn die App die aktuelle Fassung kennt. Das verhindert ungewolltes Überschreiben.
- **Merkmal „gesichert“ neu:** Was Scheibe 3 als gesichert vermerkt hat, lag im Ordner. Nach dem Update gilt es als noch nicht bei GitHub gesichert.
- **Nur GitHub erreichbar:** Die Seite erlaubt dem Browser neben eigenen Dateien nur Verbindungen zu `api.github.com`.
- **Schreibrecht prüfen:** Beim Verbinden legt die App einen losen Testinhalt ohne Commit an (Git-Blob). So fällt ein fehlendes Recht sofort auf und nicht erst beim ersten Sichern.
- **Test ohne echten Token:** Am PC antwortet ein nachgebautes GitHub. Das echte Repo wird nur am Handy benutzt.

## Ablauf bei jedem Schritt
- Vor dem Commit: Typprüfung, Tests und Build, IOSP/PoMO-Prüfung, Datenschutz-Prüfung.
- Danach anhalten, Prüfergebnis kurz zeigen und auf das Okay warten.
- Das Repo ist öffentlich: Vor jedem Push wird gefragt. Gepusht wird erst nach Schritt 4, damit das Handy nie einen halben Umbau bekommt.

## Schritte
1. **Verbinden:** Abschnitt „Sicherung“ unter Mehr mit Repo, Token, „Verbinden“ und „Verbindung trennen“. Der Token liegt getrennt von den Trainingsdaten in der App.
   - Prüfung: öffentliches Repo, alter Token-Typ, falscher Token, fehlendes Schreibrecht, unbekanntes Repo, kein Internet. Der Token taucht in keiner Meldung, Adresse oder Sicherung auf.
2. **Hochladen statt Ordner:** wenige Sekunden nach der letzten Änderung, beim Verlassen, bei neuem Internet und beim Start. Ordnerzugriff und Zugriffs-Bildschirm fallen weg.
   - Prüfung: schnelles Tippen ergibt einen Stand, Flugmodus und Nachholen, Beenden direkt nach der Eingabe, abgebrochenes Hochladen, gesperrter Token, GitHub gestört, Repo inzwischen öffentlich. Der Eintrag aus Scheibe 3 bleibt erhalten.
3. **Wiederherstellen und Nachfragen:** leere App füllen, fremden oder neueren Stand zeigen, beschädigte und zu neue Sicherung erkennen. Wird der Stand von GitHub gewählt, lädt die App ihren eigenen vorher hoch, damit er im Verlauf bleibt.
   - Prüfung: Browserdaten löschen und wiederherstellen, beide Antworten, nichts wird ungefragt überschrieben.
4. **Gesamtprüfung am PC:** alle Abläufe im gebauten Stand, offline, im Hoch- und Querformat, auch das Update von Scheibe 3. Die App ruft nur GitHub auf.
5. **Push nach dem Ja, dann Test am Handy:** privates Repo und Token anlegen, danach die Liste in der Spezifikation durchgehen.
