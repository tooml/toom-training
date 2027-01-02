# Toom Training

Installierbare Web-App (PWA), um Krafttraining zu planen, durchzuführen und auszuwerten. Sie ist für den eigenen Gebrauch, läuft nach dem ersten Laden offline und wird auf einem Android-Handy bedient.

## Ablauf

- `docs/concept.md` enthält die getroffenen Entscheidungen. Vor jeder Spezifikation lesen.
- Was gebaut wird, steht in `docs/specs/`. Die Spezifikation gilt. Passt ein Wunsch nicht dazu, erst nachfragen und dann zuerst die Spezifikation ändern.
- Vor jeder Änderung an der Oberfläche `docs/design.md` lesen und einhalten. Neue Farben, Schriftgrößen oder Knopfarten erst nach Rückfrage und zuerst dort eintragen.
- Immer nur eine Scheibe auf einmal. Nichts vorbereiten, was erst eine spätere Scheibe braucht.
- Bei unklaren Punkten fragen, statt etwas anzunehmen.
- Vor „fertig“ Typprüfung, Tests und Build ausführen und das Ergebnis nennen. Was nur am Handy prüfbar ist, als offene Prüfung auflisten.
- Kurz darauf hinweisen, wenn etwas gegen diesen Ablauf läuft, und sagen, was besser wäre.

## Technik

- TypeScript mit `strict`, SolidJS 2. Kobalte für Bedienelemente, sobald eine Scheibe sie braucht.
- Solid 2 unterscheidet sich von Solid 1. Im Zweifel die aktuelle Dokumentation lesen, nicht aus dem Gedächtnis arbeiten.
- Veröffentlicht wird über GitHub Pages. Es gibt keinen eigenen Server.
- Neue Abhängigkeiten nur mit kurzer Begründung und nach Zustimmung.
- Texte in der App auf Deutsch, Namen im Code auf Englisch.

## Aufbau

- Module nach fachlicher Zusammengehörigkeit, nicht nach technischer Art. Vorgesehen sind `training`, `plans`, `progression`, `progress`, `backup`, `shared` und `app`. Ein Modul entsteht erst, wenn eine Scheibe es braucht.
- Daten als `type` ohne Logik, keine Klassen.
- Zustand in Solid Stores, fachlich aufgeteilt und per Context bereitgestellt.
- Kleine, wiederverwendbare Komponenten.

## IOSP und PoMO (verbindlich)

Diese beiden Prinzipien haben Vorrang vor kürzerem Code. Sie gelten für Funktionen, Komponenten und Module der App.

### IOSP: Jede Funktion ist entweder Integration oder Operation

- **Operation:** enthält nur Logik, also Berechnungen, Bedingungen, Schleifen, Zugriffe auf Bibliotheken oder den Browser. Sie ruft keine eigene Funktion aus diesem Projekt auf.
- **Integration:** ruft nur eigene Funktionen auf und reicht Ergebnisse weiter. Sie enthält kein `if`, kein `? :`, kein `&&` oder `||`, keine Schleife, keine Rechnung und keinen direkten Aufruf von Bibliotheken.
- Mischformen sind nicht erlaubt. Braucht eine Operation das Ergebnis einer anderen Funktion, holt es die Integration und übergibt es als Parameter.
- Erlaubt in Integrationen: `await`, Objekte aus fertigen Werten bilden und `liste.map(eigeneFunktion)` ohne Logik im Aufruf.

```ts
// Falsch: rechnet selbst und ruft eigene Funktionen auf
function nextWeight(plan: Plan, percent: number): number {
  const max = findOneRepMax(plan);
  return roundToPlate((max * percent) / 100);
}

// Richtig: Integration, nur Aufrufe
function nextWeight(plan: Plan, percent: number): number {
  const max = findOneRepMax(plan);
  const raw = percentOf(max, percent);
  return roundToPlate(raw);
}

// Richtig: Operationen, nur Logik
function percentOf(max: number, percent: number): number {
  return (max * percent) / 100;
}

function roundToPlate(kg: number): number {
  return Math.round(kg / 2.5) * 2.5;
}
```

### PoMO: Bausteine kennen einander nicht

- Ein Baustein weiß nicht, wer ihn aufruft, was vorher war oder was danach kommt. Sein Name beschreibt nur die eigene Aufgabe.
- Er bekommt alles über Parameter oder Props und gibt ein Ergebnis zurück. Er greift nicht auf den Zustand eines anderen Bausteins zu.
- Daten fließen in eine Richtung. Nur eine Integration verbindet Bausteine miteinander.
- Fachliche Module importieren einander nicht. `app` verbindet sie über ihre `index.ts`. Gemeinsame Typen und Basis-Komponenten liegen in `shared`.

### In Solid-Komponenten

- **Bereichs-Komponenten sind Integrationen:** Sie holen den Zustand aus dem Context, setzen andere Komponenten zusammen und verbinden deren Ereignisse.
- **Anzeige-Komponenten kennen nur ihre Props:** Sie greifen auf keinen Store zu und melden Ereignisse über Props wie `onSelect`.
- Berechnungen und Bedingungen stehen in Operationen außerhalb des JSX.
- Erlaubte Ausnahme: `<Show>`, `<For>` und `<Switch>` in Integrationen, wenn sie nur fertige Werte bekommen, z. B. `when={isFinished()}` statt `when={sets().length > 3 && !paused()}`.

### Prüfung vor „fertig“

1. Jede neue oder geänderte Funktion und Komponente als Integration oder Operation einordnen. Lässt sie sich nicht einordnen, aufteilen.
2. Prüfen, ob eine Operation eine eigene Funktion aufruft oder eine Integration Logik enthält.
3. Prüfen, ob ein Baustein oder Modul einen Nachbarn kennt.
4. Verstöße beheben. Ist eine Ausnahme wirklich nötig, vorher fragen und den Grund nennen.

## Daten und Sicherheit

- **Das Repo ist öffentlich.** Jeder Commit ist für alle lesbar, auch wenn die Datei später gelöscht wird.
- Keine persönlichen Daten, Trainingspläne, Trainingsdaten, Exporte oder Namen privat genutzter Dienste in Code, Doku, Tests oder Commits. Beispieldaten sind erfunden.
- Keine Passwörter, Schlüssel oder Zugangsdaten im Repo.
- Trainingsdaten liegen nur auf dem Gerät und, wenn eingerichtet, als Sicherung im eigenen privaten GitHub-Repo. Die App verbindet sich dafür nur mit `api.github.com` und sendet sonst nichts. Schriften und Bilder liegen in der App.
- Der GitHub-Token wird nur in der App eingetragen. Token und Name des privaten Repos kommen nie in Code, Doku, Tests oder Commits, der Token auch nie in Meldungen der App.

### Datenschutz-Prüfung (immer zum Schluss)

Vor jedem Commit selbstständig ausführen, ohne dass jemand daran erinnert:

1. Alle Änderungen lesen, auch neue Dateien (`git status`, `git diff HEAD`).
2. Nach echten Namen, E-Mail-Adressen, Orten, Gesundheitsangaben, Trainingswerten, Trainingsplänen, Exporten, Fotos, Passwörtern und Schlüsseln suchen. Erlaubt sind der GitHub-Name `tooml`, der App-Name und die noreply-Adresse.
3. Prüfen, ob `git config user.email` auf `@users.noreply.github.com` endet.
4. Das Ergebnis in einer Zeile nennen: „Datenschutz: nichts gefunden“ oder den Fund mit Datei und Zeile. Bei einem Fund oder im Zweifel nicht committen, sondern fragen.
