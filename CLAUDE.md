## Agent skills

### Issue tracker

Issues und Specs liegen als Markdown-Dateien unter `.scratch/<feature>/` (lokales Markdown, kein GitHub-Tracker). Siehe `docs/agents/issue-tracker.md`.

### Triage labels

Standard-Vokabular: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. Siehe `docs/agents/triage-labels.md`.

### Domain docs

Single-context: ein `GLOSSARY.md` plus `docs/adr/` im Repo-Root. Siehe `docs/agents/domain.md`.
## Hilfs-Apps

Begriffe siehe `GLOSSARY.md`. Veröffentlicht wird über GitHub Pages direkt von `main` aus dem Repo-Root, ohne Build.

- Jede Hilfs-App liegt in einem eigenen Ordner `<slug>/index.html` (Slug kleingeschrieben, ohne Umlaute) und ist für sich lauffähig. Neue Apps bekommen auf der Startseite `index.html` eine Karte (Symbol, Titel, Einzeiler; das Symbol schlägt Claude vor, der Nutzer kann es ändern). Die Karten stehen in einer Spalte, alphabetisch nach Titel sortiert; neue Karten entsprechend einsortieren. Jede Karte (`<li>`) trägt `data-category="<kuerzel>"` mit genau einer Kategorie aus der Liste `CATS` im Skript der Startseite (alphabetisch, Kürzel kleingeschrieben ohne Umlaute). Die Kategorie schlägt Claude beim Import vor. Passt keine bestehende, vor dem Anlegen einer neuen nachfragen und sie dann in `CATS` ergänzen.
- Jede Hilfs-App enthält oben links im Seitenfluss (nicht schwebend) einen Zurück-Link `<a class="back" href="../">&larr; Zurück zum Sackmesser</a>` mit eigenem, in die App eingebautem CSS (muted-Farbe, beim Darüberfahren unterstrichen). Beim Import automatisch einbauen, keine gemeinsame Datei.
- Das Repo ist öffentlich: nur private Inhalte importieren, nichts von Arbeitgeber oder Kunden.
- Importiert wird nur, was der Nutzer einzeln nennt (Artefakt-URL), nie automatisch. Vor dem Import prüfen, ob das Artefakt Laufzeit-Funktionen von claude.ai nutzt (`window.claude`, gemeinsamer Speicher, Fragen an Claude). Falls ja: nicht von sich aus ändern, sondern melden und entscheiden lassen.
- Alle Apps teilen sich denselben `localStorage`-Ursprung: Schlüssel immer mit `sackmesser:<slug>:` präfixen.
- Nicht committen oder pushen ohne ausdrückliches Okay.