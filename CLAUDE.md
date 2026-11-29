## Agent skills

### Domain docs

Single-context: ein `GLOSSARY.md` plus `docs/adr/` im Repo-Root. Siehe `docs/agents/domain.md`.

## Hilfs-Apps

Begriffe siehe `GLOSSARY.md`. Veröffentlicht wird über GitHub Pages direkt von `main` aus dem Repo-Root, ohne Build. Jede Hilfs-App liegt als eigenständige Seite in `<slug>/index.html`.

- Importieren mit `/import-artefakt`, nur was der Nutzer einzeln nennt.
- Das Repo ist öffentlich: nur Privates importieren, Berufliches (Arbeitgeber, Kunden) bleibt draussen.
- Alle Apps teilen sich einen `localStorage`-Ursprung. Die Regeln zu Schlüsseln, Zurück-Link, Karten, Kategorien und externen Quellen prüft `scripts/check.mjs` als Pre-Commit-Hook.
- Nach einem neuen Klon einmal `powershell -ExecutionPolicy Bypass -File scripts/setup.ps1` ausführen: aktiviert den Hook und verlinkt die Skills.
