## Agent skills

### Issue tracker

Issues und Specs liegen als Markdown-Dateien unter `.scratch/<feature>/` (lokales Markdown, kein GitHub-Tracker). Siehe `docs/agents/issue-tracker.md`.

### Triage labels

Standard-Vokabular: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. Siehe `docs/agents/triage-labels.md`.

### Domain docs

Single-context: ein `GLOSSARY.md` plus `docs/adr/` im Repo-Root. Siehe `docs/agents/domain.md`.

## Hilfs-Apps

Begriffe siehe `GLOSSARY.md`. Veröffentlicht wird über GitHub Pages direkt von `main` aus dem Repo-Root, ohne Build. Jede Hilfs-App liegt als eigenständige Seite in `<slug>/index.html`.

- Importieren mit `/import-artefakt`, nur was der Nutzer einzeln nennt.
- Das Repo ist öffentlich: nur Privates importieren, Berufliches (Arbeitgeber, Kunden) bleibt draussen.
- Alle Apps teilen sich einen `localStorage`-Ursprung. Die Regeln zu Schlüsseln, Zurück-Link, Karten, Kategorien und externen Quellen prüft `scripts/check.mjs` als Pre-Commit-Hook (nach einem neuen Klon: `git config core.hooksPath .githooks`).
- Nicht committen oder pushen ohne ausdrückliches Okay.