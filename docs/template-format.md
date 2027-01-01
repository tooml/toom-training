# Format für Templates

Version 1. Ein Template ist eine JSON-Datei. `docs/examples/template.json` nutzt jede Vorgabe mindestens einmal. Was ein Template fachlich bedeutet, steht in `docs/specs/training-plans.md`.

## Allgemein

- Alle Felder sind Pflicht, wenn nicht „freiwillig“ dabeisteht. Freiwillige Felder werden weggelassen, nicht auf `null` gesetzt.
- Felder, die hier nicht stehen, sind Fehler. So fällt ein Tippfehler auf.
- IDs bestehen aus Kleinbuchstaben, Ziffern und Bindestrichen. Jede gibt es in ihrer Liste nur einmal.
- Texte sind nicht leer. Zahlen stehen ohne Anführungszeichen und mit Punkt, z. B. `2.5`.
- Ein **Bereich** ist `{ "from": 8, "to": 12 }`, und `from` ist kleiner als `to`.
- Eigene Werte wie das 1RM stehen nie in der Datei.

## Template

| Feld | Inhalt |
| --- | --- |
| `format` | immer `"toom-training-template"` |
| `version` | `1` |
| `id` | feste ID des Templates |
| `name` | Name |
| `description` | Kurzbeschreibung |
| `goals` | Liste der Ziele, darf leer sein |
| `startValues` | Liste der Werte für den Start, darf leer sein |
| `exercises` | Liste aller Übungen, mindestens eine |
| `weeks` | Liste der Wochen, mindestens eine |

**Ziel:** `name` und `target`, beides Text, z. B. „Kniebeuge“ und „1 × 100 kg“.

**Startwert**

| Feld | Inhalt |
| --- | --- |
| `id`, `name` | feste ID und Name |
| `unit` | `"kg"` oder `"reps"` (Wiederholungen) |
| `later` | freiwillig, `true`: Der Wert wird erst im Training gefunden. |
| `guide` | freiwillig, nur mit `later`: Richtwert als Zahl über 0 oder Bereich |

**Übung**

| Feld | Inhalt |
| --- | --- |
| `id`, `name` | feste ID und Name |
| `kind` | Art, siehe unten |
| `weightStep` | freiwillig, kleinster Gewichtsschritt in kg (über 0), sonst 2,5. Nur bei `weightReps` und `distance`. |
| `link` | freiwillig, Anleitung, beginnt mit `https://` |
| `alternatives` | freiwillig, IDs von Ersatzübungen aus derselben Datei |

## Woche und Training

- **Woche:** `name` (freiwillig) und `workouts`, mindestens ein Training. Die Nummer ergibt sich aus der Reihenfolge.
- **Training:** `name` und `exercises`, mindestens eine Übung im Training.

**Übung im Training**

| Feld | Inhalt |
| --- | --- |
| `exercise` | ID der Übung |
| `pair` | freiwillig, kurzer Text, z. B. `"A"`. Genau zwei direkt aufeinanderfolgende Übungen mit demselben Text gehören als Wechsel zusammen. |
| `warmup` | freiwillig, Liste der Aufwärmsätze |
| `sets` | Liste der Arbeitssätze, mindestens einer |
| `restSeconds` | Pause in Sekunden, `0` heißt ohne Pause |
| `note` | freiwillig, Hinweis |

## Sätze

| Feld | Inhalt |
| --- | --- |
| `type` | nur bei Arbeitssätzen: `"normal"`, `"top"` (Topsatz), `"backoff"` (Satz nach dem Topsatz) oder `"test"` (Testversuch) |
| `count` | freiwillig, Zahl gleicher Sätze, sonst 1 |
| `perSide` | freiwillig, `true`: je Seite. Nicht bei `check`. |

Dazu kommt, was die Art der Übung erlaubt:

| `kind` | Art | Pflicht | Freiwillig |
| --- | --- | --- | --- |
| `weightReps` | Gewicht × Wiederholungen | `reps` | `weight`, `rir` |
| `reps` | Nur Wiederholungen | `reps` | `heightCm`, `rir` |
| `distance` | Strecke | `meters` | `weight` |
| `check` | Abhaken | – | `seconds` |
| `hold` | Zeit halten | `seconds` | – |

- `meters`, `seconds` und `heightCm` sind Zahlen über 0.
- `rir` ist eine Zahl ab 0 oder ein Bereich.

**Wiederholungen (`reps`)**

| Schreibweise | Bedeutung |
| --- | --- |
| `5` | feste Zahl |
| `{ "from": 8, "to": 12 }` | Bereich |
| `"max"` | so viele wie möglich |
| `{ "startValue": "push-up-max", "add": -3 }` | Startwert plus oder minus eine Zahl, Einheit `reps` |

**Gewicht (`weight`)**: Fehlt es, gibt es keine Vorgabe.

| Schreibweise | Bedeutung |
| --- | --- |
| `{ "type": "percent", "startValue": "squat-1rm", "percent": 77 }` | Prozent von einem Startwert |
| `{ "type": "startValue", "startValue": "row-start", "add": 2.5 }` | Startwert plus oder minus kg, `add` darf 0 sein |
| `{ "type": "fixed", "kg": 20 }` | feste kg, größer als 0 |
| `{ "type": "topSet", "percent": 90 }` | Prozent vom letzten Topsatz davor in derselben Übung |
| `{ "type": "firstSet", "percent": 50 }` | nur Aufwärmsätze: Prozent vom ersten Arbeitsgewicht der Übung |
| `{ "type": "bodyweight" }` | Körpergewicht ohne Zusatz |
| `{ "type": "bodyweight", "added": … }` | Körpergewicht mit Zusatz. `added` ist ein Gewicht vom Typ `fixed` oder `startValue`. |

- Startwerte für Gewichte haben die Einheit `kg`.
- `percent` ist größer als 0 und höchstens 200.
- `topSet` und `firstSet` gehen nicht, wenn der Satz, auf den sie sich beziehen, ein Körpergewicht hat.
- Hat dieser Satz keine Gewichtsvorgabe, ergibt sich das Gewicht erst im Training.

## Version

Kommt etwas dazu, das ältere App-Versionen nicht verstehen, steigt `version`. Ist sie höher als die der App, bittet die App um ein Update.
