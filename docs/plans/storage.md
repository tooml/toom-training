# Plan: Scheibe 3, Speichern und Sichern

## Entschieden
- **Keine neuen Pakete:** Gespeichert wird direkt über IndexedDB und den Ordnerzugriff des Browsers.
- **Ordner:** Der in Scheibe 2 gewählte Ordner wird übernommen und muss nicht neu gewählt werden.

## Ablauf bei jedem Schritt
- Vor dem Commit: Typprüfung, Tests und Build, IOSP/PoMO-Prüfung, Datenschutz-Prüfung.
- Danach anhalten, Prüfergebnis kurz zeigen und auf das Okay warten.
- Das Repo ist öffentlich: Vor jedem Push wird gefragt.

## Schritte
1. **In der App speichern:** Testeintrag unter Mehr statt des Ordner-Tests. Jede Änderung wird sofort gespeichert.
   - Prüfung: Der Eintrag übersteht Neuladen und sofortiges Beenden.
2. **In den Ordner sichern:** Zwei Dateien im Wechsel, „Sicherung ausstehend“ und Nachholen.
   - Prüfung: Abbruch beim Schreiben, beschädigte Datei, fehlender Zugriff.
3. **Zugriffs-Bildschirm:** Beim Start, nach dem Neuladen und bei der Rückkehr, samt „Ohne Sicherung weiter“.
   - Prüfung: alle Zustände, im Hoch- und Querformat.
4. **Wiederherstellen:** Aus dem Ordner laden und bei unterschiedlichen Ständen nachfragen.
   - Prüfung: Browserdaten löschen und wiederherstellen, auch aus einer älteren Sicherung.
5. **Push nach dem Ja, dann Test am Handy:** Liste in der Spezifikation durchgehen, auch das Löschen aller Websitedaten.
