# Plan: Scheibe 1, installierbare Offline-App

## Entschieden
- **F1, Repo:** Es wird in Schritt 6 öffentlich, nach Datenschutz-Prüfung der ganzen Historie und ausdrücklichem Ja. Umgeschaltet wird von Hand, nicht durch Claude.
- **F2, Version unter Mehr:** Datum und Kurz-Hash des Commits, z. B. „2026-12-31 · a1b2c3d“.
- **F3, Zurück-Taste:** Zurück führt immer direkt zu Heute, auch nach Pläne → Fortschritt. Neuladen im Browser behält den Bereich, ein neuer Start öffnet Heute.
- **F4, leere Bereiche:** Überall steht „Hier ist noch nichts.“
- **F5, Abhängigkeiten:**
  - App: `solid-js`, `@solidjs/web`, `@fontsource-variable/bricolage-grotesque`.
  - Bau: `vite`, `@solidjs/vite-plugin`, `typescript`, `vitest`, `@types/node`.
  - Offline: `vite-plugin-pwa` samt Workbox.
  - Weitere Pakete nur nach Zustimmung. Kobalte noch nicht.

## Ablauf bei jedem Schritt
- Vor dem Commit: Typprüfung, Tests und Build (ab Schritt 1), IOSP/PoMO-Prüfung, Datenschutz-Prüfung.
- Nach jedem Commit pushen, solange das Repo privat ist. Sobald es öffentlich ist, wird vor jedem Push gefragt.
- Danach anhalten, Prüfergebnis kurz zeigen und auf das Okay warten.

## Werkzeug für Screenshots und PNG-Symbole
- Das installierte Chromium 159, ohne neues Paket und nicht als Teil des Repos.
- **PNG-Symbole:** Chromium rendert das SVG ohne Fenster; mit 192 und 512 px ausprobiert.
- **Screenshots und Browser-Prüfungen:** Chromium wird über seine Entwickler-Schnittstelle aus einem Wegwerf-Skript mit Node gesteuert. Das ist nötig, weil die Seite ohne Fenster sonst mindestens 500 px breit ist und 320 und 390 px nicht echt wären.

## Schritte
0. **Spezifikation und Plan:** F2, F3, F4 und `noindex` in `docs/specs/offline-app.md` eintragen, diesen Plan als `docs/plans/offline-app.md` ablegen.
   - Prüfung: Diff gemeinsam lesen; Spezifikation und Plan widersprechen sich nicht.
   - Commit: `Spezifikation ergänzt und Plan für Scheibe 1`
1. **Grundgerüst:** npm, Vite, TypeScript `strict`, Solid 2, `.gitignore` (auch `.idea/`), leere Startseite mit `noindex` im Modul `app`.
   - Prüfung: Typprüfung, ein erster Test und Build laufen durch; keine Konsolenfehler; `noindex` steht in der gebauten Seite.
   - Commit: `Grundgerüst mit Vite und Solid 2`
2. **Vier Bereiche und Layout:** Überschrift, Satz, feste Leiste, Farben, eigene Schrift, Version unter Mehr. Bereichs-Komponenten als Integration, Anzeige-Komponenten nur mit Props.
   - Prüfung: Tests für die Operationen; Screenshots bei 320, 390 × 844 und 1280 px; Maße, Farben und Schrift gegen die Spezifikation.
   - Commit: `Vier leere Bereiche mit Navigationsleiste`
3. **Zurück-Taste:** Browser-Verlauf so führen, dass höchstens ein Eintrag über Heute liegt.
   - Prüfung: Tests für die Entscheidungslogik; im Browser Pläne → Fortschritt → Zurück ergibt Heute, nochmals Zurück verlässt die App; Neuladen behält den Bereich.
   - Commit: `Zurück-Taste führt zu Heute`
4. **Name, Symbol, Manifest:** „T“ mit kleiner Langhantel als SVG und PNG (192, 512, maskierbar), eigenes Fenster (`standalone`), Pfade unter `/toom-training/`.
   - Prüfung: Chromium meldet die App als installierbar; „T“ und Langhantel bleiben im maskierten Symbol vollständig.
   - Commit: `App-Name, Symbol und Manifest`
5. **Offline und Updates:** Der Service Worker speichert alle Dateien samt Schrift. Eine neue Version wartet, bis die App ganz geschlossen war; kein `skipWaiting`, kein automatisches Neuladen.
   - Prüfung am gebauten Stand: offline starten; Version B bereitstellen, A läuft weiter, B kommt nach dem Schließen; abgebrochenes Update lässt A offline starten; Netzwerkliste zeigt nur eigene Dateien.
   - Commit: `Offline-Start und Updates im Hintergrund`
6. **Veröffentlichung**, in dieser Reihenfolge:
   - a) Datenschutz-Prüfung über alle Dateien und die ganze Historie samt Commit-Texten und Autoren. Ergebnis zeigen, **anhalten und auf das Ja warten**.
   - b) Von Hand: Repo öffentlich schalten und unter Settings → Pages als Quelle „GitHub Actions“ wählen.
   - c) Workflow ergänzen: Bei jedem Push auf `main` laufen Typprüfung, Tests und Build; veröffentlicht wird nur bei Erfolg. Push nach Rückfrage.
   - Prüfung: Workflow ist grün, die Pages-Adresse lädt, `noindex` ist dort vorhanden, die Prüfungen aus 4 und 5 gelten auch dort.
   - Commit: `Veröffentlichung über GitHub Pages`
7. **Abnahme am Handy:** Installieren, Flugmodus, Neustart, Bereiche und Zurück-Taste am Handy prüfen; Funde werden einzeln korrigiert. Bestandenes in der Spezifikation abhaken. Dieser Push ist zugleich die neue Version für den Update-Test.
   - Prüfung: Mehr zeigt bei einem späteren Start den neuen Hash, ohne Neuinstallation.
   - Commit: `Abnahme am Handy dokumentiert`, danach `Update-Test bestätigt`

## „Fertig, wenn …“ → Schritt (gebaut in, abgenommen in)
- Installieren, Symbol und Name: 4 und 6, abgenommen in 7
- Ohne Adressleiste: 4, abgenommen in 7
- Flugmodus nach dem Schließen: 5, abgenommen in 7
- Flugmodus nach Handy-Neustart: 5, abgenommen in 7
- Vier Bereiche offline und wie im Layout: 2 und 5, abgenommen in 7
- Neue Version ohne Neuinstallation: 2, 5 und 6, abgenommen in 7
- Keine fremden Server: 2 und 5, geprüft in 5 und an der Pages-Adresse in 6
- Keine persönlichen Daten im Repo: vor jedem Commit, ganze Historie in 6a
