# Plan: Scheibe 2, Ordner-Test

## Entschieden
- **Modul:** Der Code liegt in `backup`. `app` bindet ihn unter Mehr ein.
- **Keine neuen Pakete:** Der Ordner wird direkt über IndexedDB gemerkt. Normale Knöpfe reichen, Kobalte noch nicht.
- **Eigene Typen:** TypeScript kennt den Ordner-Dialog und die Erlaubnis-Abfragen nicht. Eine kleine Typdatei ergänzt sie.

## Ablauf bei jedem Schritt
- Vor dem Commit: Typprüfung, Tests und Build, IOSP/PoMO-Prüfung, Datenschutz-Prüfung.
- Danach anhalten, Prüfergebnis kurz zeigen und auf das Okay warten.
- Das Repo ist öffentlich: Vor jedem Push wird gefragt.

## Grenze am PC
Der echte Ordner-Dialog lässt sich ohne Fenster voraussichtlich nicht bedienen. In Chromium ersetzt ihn ein Ordner im browsereigenen Speicher. Dialog, Erlaubnis und echte Dateien zeigt erst das Handy.

## Schritte
1. **Ordner wählen und merken:** Auswahl, Name, Erlaubnis und „Zugriff erlauben“, samt den zugehörigen Sonderfällen.
   - Prüfung: Tests für die Entscheidungslogik; in Chromium bleibt der Ordner nach komplettem Schließen bekannt.
   - Commit: `Ordner wählen und merken`
2. **Testdatei schreiben und lesen:** Erfundener Text mit Uhrzeit, Meldungen für Erfolg und Fehler.
   - Prüfung: Erneutes Schreiben ersetzt die Datei; fehlende Datei und gelöschter Ordner ergeben die richtige Meldung; Screenshots bei 320, 390 und 1280 px; auch offline.
   - Commit: `Testdatei schreiben und lesen`
3. **Push nach dem Ja:** Schritt 1 und 2 gehen zusammen online.
   - Prüfung: Workflow ist grün, die Pages-Adresse zeigt den Ordner-Test.
4. **Test am Handy:** Liste in der Spezifikation durchgehen; Ergebnisse, Android- und Chrome-Version und Empfehlung eintragen. Dieser Push ist zugleich das Update für die letzten Punkte.
   - Commit: `Ergebnis des Ordner-Tests`, danach `Ordner-Test nach Update bestätigt`
