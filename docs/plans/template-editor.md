# Plan: Scheibe 7, Templates in der App erstellen

## Entschieden
- **Kurzbeschreibung** ist ein Pflichtfeld, auch auf „Neues Template“.
- **Wechsel:** Entfernen macht die andere Übung nach einem Hinweis zur normalen. Beim Verschieben wandert das Paar gemeinsam, dazwischen passt nichts.
- **Nicht übernommene Eingaben** gehören zum Entwurf. „Entwurf fortsetzen“ öffnet die Übung wieder damit, nur „Abbrechen“ verwirft sie.

## Annahmen
- **Noch offen:** Nur „eigene Übungen“ und „Templates in der App bearbeiten“ werden durch ihre Reste ersetzt. Training, Regeln, Fortschritt, Export/Import und Einstellungen bleiben stehen, denn auch sie fehlen noch.
- **Neue Übungen** kommen erst mit „Speichern“ in die App. Wird der Entwurf verworfen, entstehen sie nicht.
- **Ersatzübungen** einer gewählten Übung kommen mit in die Übungsliste des Templates, sonst lehnt die Prüfung es ab.
- **1RM dieser Übung:** zuerst der Startwert, den sie im Template schon für Prozent nutzt, dann einer mit passender ID oder passendem Namen, sonst ein neuer.
- **Unlesbare Zahlen** meldet schon „Übernehmen“ am Feld. Fehlende Angaben nennt erst „Speichern“ mit der Stelle.
- **Wochennamen** wie „leicht“ werden angezeigt und mitkopiert, sind aber noch nicht änderbar.
- **Entwurf** liegt im `localStorage`: sofort geschrieben, getrennt von der Sicherung. Keine neuen Pakete, Auswahlfelder kommen vom Browser.

## Schritte
Nach jedem Schritt: Typprüfung, Tests, Build, IOSP/PoMO- und Datenschutz-Prüfung. Alle Schritte laufen am Stück, die Prüfung am Handy kommt nach dem Push.

1. **Konzept und Spezifikation:** In `docs/concept.md` werden Templates importiert oder in der App angelegt und bearbeitet, „Noch offen“ wie oben. Die Spezifikation zieht von `docs/plans/` nach `docs/specs/template-editor.md` um, ergänzt um die Punkte oben. Dieser Plan kommt nach `docs/plans/`. In `training-plans.md` verweist die Grenze „kein Bearbeiten“ auf Scheibe 7.
2. **Änderungen am Template,** ohne Oberfläche: Wochen, Trainings, Übungen und Sätze ändern, für alle oder nur diese Woche. Tests: nur Geändertes wird übertragen, abweichende Wochen werden genannt, Startwerte entstehen und verschwinden, Wechsel und nicht einstellbare Angaben bleiben.
3. **Entwurf und Speichern:** merken, fortsetzen, verwerfen, mit der Import-Prüfung prüfen und speichern. Meldungen ohne Dateisprache, z. B. „Woche 2, Tag 1: keine Übung“. Tests: Neustart, unlesbarer Entwurf, inzwischen ersetztes oder gelöschtes Template.
4. **Anlegen und Editor:** „+ Neu“, „Neues Template“, Editor mit Wochen und Trainings, „Entwurf fortsetzen“ und die Rückfragen. „Weiter“ ersetzt die Seite im Verlauf, damit Zurück zu Pläne führt.
5. **Übung wählen und neu anlegen:** Suche, Name und Art, Hinweis bei gleichem Namen.
6. **Übung im Template:** Satzgruppen je Art, Gewicht mit Bezug, Pause, Verschieben, Entfernen. Nicht einstellbare Angaben sind sichtbar, aber gesperrt.
7. **Bearbeiten und Kopieren** in der Template-Ansicht, mit Hinweis bei laufendem Plan.
8. **Gesamtprüfung am PC:** gebauter Stand, offline, Hoch- und Querformat, das Beispiel bearbeiten und vergleichen, Plan starten, Wiederherstellen mit nachgebautem GitHub.
9. **Push,** dann die Liste „Fertig, wenn …“ am Handy.
