# Plan: Scheibe 5, Template importieren und ansehen

## Entschieden
- **Prozent vom Topsatz** kommt dazu. Davor muss in derselben Übung ein Topsatz stehen, sonst lehnt die Prüfung die Datei ab.
- **Bekannte Übungen bleiben unverändert.** Zum Korrigieren bekommt die Übung in der Datei eine neue ID.
- **Keine neuen Pakete:** Prüfung selbst geschrieben, weil sie deutsche Stellen wie „Woche 3, Tag 2, Kniebeuge“ nennen muss. Rückfragen über das `<dialog>` des Browsers statt Kobalte.
- **Strenge Prüfung:** Auch unbekannte Felder, doppelte IDs und Verweise auf fehlende Übungen oder Startwerte sind Fehler. Die App zeigt alle gefundenen Stellen.
- **Gewichtsschritt** ist eine freiwillige Angabe je Übung.
- **Sicherung bekommt Format 2:** Format 1 bleibt lesbar, der Testeintrag entfällt. Eine ältere App-Version bittet dann um ein Update, statt die Datei für beschädigt zu halten.
- **Ohne Testeintrag** steht der Speicherstatus unter Mehr bei „Sicherung“. Scheitert das Speichern beim Import, sagt es die Import-Seite. Die Auswahl „Welcher Stand gilt?“ zeigt „2 Templates, 14 Übungen“.
- **Module:** neu `src/plans` (Format, Prüfung, Anzeige) und `src/shared` (gemeinsame Typen, Knopf). `backup` kennt nur den gemeinsamen Datentyp aus `shared`, `app` verbindet beide.

## Schritte
Nach jedem Schritt: Typprüfung, Tests, Build, IOSP/PoMO- und Datenschutz-Prüfung, dann anhalten und auf dein Okay warten.

1. **Spezifikation und Format:** `training-plans.md` um die Punkte oben ergänzen. Format in `docs/template-format.md` beschreiben, dazu `docs/examples/template.json`, erfunden und mit jeder Vorgabe einmal.
2. **Prüfung:** Typen und Prüfung in `src/plans`, noch ohne Oberfläche. Tests: Das Beispiel ist gültig, jede Fehlerart nennt ihre Stelle, eine neuere Version führt zur Bitte um ein Update.
3. **Speichern und Sichern:** Templates und Übungen in einem gemeinsamen Stand, damit nie ein halbes Template entsteht. Tests: Umstieg von Format 1, Wiederherstellen, Ersetzen, Löschen, abweichende Übungsart. Der Testeintrag fällt hier schon weg, weil der neue Stand ihn nicht mehr enthält.
4. **Unterseiten und Zurück-Taste:** Unterseite → Pläne → Heute, auch nach Neuladen und beim Wechsel über die Leiste. Hier muss der bisherige Verlauf umgebaut werden.
5. **Importieren:** Dateiauswahl, Vorschau, Fehlerliste, „Ersetzen“ oder „Abbrechen“. Die Vorschau bleibt erhalten, wenn die App beim Zurückkehren aus der Dateiauswahl neu abgleicht.
6. **Übersicht und Ansehen:** Template-Karten ohne „Starten“, Wochen blättern, Kurzvorgaben, alle Sätze, Löschen mit Rückfrage.
7. **Gesamtprüfung am PC:** gebauter Stand, offline, Hoch- und Querformat, Update von Scheibe 4 mit nachgebautem GitHub.
8. **Push erst nach deinem Ja,** dann die Liste „Scheibe 5“ am Handy, mit Beispiel und echtem Template.

## Große Sicherungen
- Über 1 MB liefert GitHub den Inhalt nicht direkt mit. Die App holt ihn mit einer zweiten Anfrage nach, das geht bis 100 MB.
- Für das Hochladen nennt GitHub auf diesem Weg keine Grenze. In Schritt 8 wird es mit einer großen erfundenen Datei in einem privaten Repo geprüft.
