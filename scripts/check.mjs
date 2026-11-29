// Prüft das Sackmesser auf die Regeln für Hilfs-Apps. Aufruf: node scripts/check.mjs [slug ...]
// Ohne Argument werden alle Apps geprüft. Exit-Code 1 bei Fehlern, Hinweise brechen nie ab.
// Grenze: Speicher-Schlüssel in Variablen sind nur über das Präfix im Text prüfbar, nicht über ihren Gebrauch.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SKIP_DIRS = new Set(['docs', 'scripts', 'node_modules']);

// Einzige Quelle für den Zurück-Link: Text, Ziel und erlaubte Klassen.
const BACK = { href: '../', text: '&larr; Zurück zum Sackmesser', classes: ['back', 'sm-back'] };
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const BACK_RE = new RegExp(`<a class="(?:${BACK.classes.join('|')})" href="${esc(BACK.href)}">${esc(BACK.text)}</a>`);

const errors = [];
const notes = [];
const fail = (scope, msg) => errors.push(`${scope}: ${msg}`);
const note = (scope, msg) => notes.push(`${scope}: ${msg}`);
const read = (p) => readFileSync(p, 'utf8');
const byTitle = (a, b) => a.localeCompare(b, 'de', { sensitivity: 'base' });

function checkScripts(scope, html) {
  const re = /<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g;
  let n = 0;
  for (const m of html.matchAll(re)) {
    const type = /\btype=["']?([^"'\s>]+)/.exec(m[1])?.[1];
    if (type && !/javascript/i.test(type)) continue;
    n++;
    try {
      new vm.Script(m[2], { filename: `${scope} script ${n}` });
    } catch (e) {
      fail(scope, `Skript ${n} hat einen Syntaxfehler: ${e.message}`);
    }
  }
}

function checkExternal(scope, html) {
  const refs = [
    ...[...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/g)].map((m) => ['Skript', m[1]]),
    ...[...html.matchAll(/<link\b[^>]*\brel=["']?stylesheet["']?[^>]*\bhref=["']([^"']+)["']/g)].map((m) => ['Stylesheet', m[1]]),
    ...[...html.matchAll(/<link\b[^>]*\bhref=["']([^"']+)["'][^>]*\brel=["']?stylesheet/g)].map((m) => ['Stylesheet', m[1]]),
  ];
  for (const [kind, url] of refs) {
    if (/^https:\/\/fonts\.googleapis\.com\//.test(url)) note(scope, 'lädt Schriften von Google Fonts (IP geht an Google)');
    else if (/^https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/[^/]+\/[rv]?\d[^/]*\//.test(url)) note(scope, `lädt ${kind} von cdnjs (Version fest): ${url}`);
    else fail(scope, `${kind} von nicht erlaubter oder ungepinnter Quelle: ${url}`);
  }
}

function checkApp(slug) {
  const file = join(ROOT, slug, 'index.html');
  const html = read(file);

  if (!/<title>[^<]+<\/title>/.test(html)) fail(slug, 'kein <title>');
  if (!/<meta[^>]+name=["']?viewport/.test(html)) fail(slug, 'kein Viewport-Meta (Handy-Ansicht)');
  if (!BACK_RE.test(html)) fail(slug, `Zurück-Link fehlt oder weicht ab (erwartet: <a class="back" href="${BACK.href}">${BACK.text}</a>)`);

  const prefix = `sackmesser:${slug}:`;
  if (/\b(?:local|session)Storage\b/.test(html)) {
    if (!html.includes(prefix)) fail(slug, `nutzt Browser-Speicher, aber kein Schlüssel mit Präfix "${prefix}"`);
    for (const m of html.matchAll(/\b(?:local|session)Storage\.(?:get|set|remove)Item\(\s*(["'`])([^"'`]*)\1/g)) {
      if (!m[2].startsWith(prefix)) fail(slug, `Speicher-Schlüssel ohne Präfix "${prefix}": ${m[2]}`);
    }
    for (const m of html.matchAll(/\b\w*KEY\w*\s*=\s*(["'])([^"'\\]*)\1/g)) {
      if (!m[2].startsWith(prefix)) fail(slug, `Schlüssel-Konstante ohne Präfix "${prefix}": ${m[2]}`);
    }
  }

  const claude = (html.match(/window\.claude|\bclaude\.use\b/g) || []).length;
  if (claude) note(slug, `nutzt die claude.ai-Laufzeit an ${claude} Stellen (Rückfall ausserhalb von claude.ai prüfen, nicht ohne Entscheidung ändern)`);
  if (/SpeechRecognition|webkitSpeechRecognition/.test(html)) note(slug, 'nutzt Spracherkennung des Browsers (Mikrofon, vor allem Chrome und Edge)');
  if (/speechSynthesis/.test(html)) note(slug, 'nutzt Sprachausgabe des Browsers (Stimmen je nach Gerät)');

  checkExternal(slug, html);
  checkScripts(slug, html);
}

function checkStartseite(slugs) {
  const html = read(join(ROOT, 'index.html'));
  checkScripts('Startseite', html);

  let cats = [];
  try {
    cats = JSON.parse(/const CATS = (\[[\s\S]*?\]);/.exec(html)[1]);
  } catch {
    fail('Startseite', 'Liste CATS nicht lesbar (erwartet: const CATS = [["kuerzel", "Name"], ...];)');
  }
  const names = cats.map((c) => c[1]);
  if (names.join('|') !== [...names].sort(byTitle).join('|')) fail('Startseite', 'CATS ist nicht alphabetisch nach Anzeigename');
  const keys = new Set(cats.map((c) => c[0]));

  const body = html.replace(/<!--[\s\S]*?-->/g, '');
  const cards = [...body.matchAll(/<li data-category="([^"]*)"><a class="card" href="\.\/([^"/]+)\/"[^>]*>[\s\S]*?<span class="t">([^<]*)<\/span>[\s\S]*?<\/li>/g)]
    .map((m) => ({ cat: m[1], slug: m[2], title: m[3] }));

  for (const c of cards) {
    if (!keys.has(c.cat)) fail('Startseite', `Karte "${c.title}": Kategorie "${c.cat}" steht nicht in CATS`);
    if (!existsSync(join(ROOT, c.slug, 'index.html'))) fail('Startseite', `Karte "${c.title}" verweist auf fehlenden Ordner ${c.slug}/`);
  }
  const seen = new Set();
  for (const c of cards) {
    if (seen.has(c.slug)) fail('Startseite', `mehrere Karten für ${c.slug}/`);
    seen.add(c.slug);
  }
  for (const s of slugs) if (!seen.has(s)) fail('Startseite', `keine Karte für ${s}/`);

  const titles = cards.map((c) => c.title);
  if (titles.join('|') !== [...titles].sort(byTitle).join('|')) {
    fail('Startseite', `Karten nicht alphabetisch nach Titel (Ist: ${titles.join(' | ')})`);
  }
}

const allApps = readdirSync(ROOT, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith('.') && !SKIP_DIRS.has(d.name) && existsSync(join(ROOT, d.name, 'index.html')))
  .map((d) => d.name);
const wanted = process.argv.slice(2);
for (const w of wanted) if (!allApps.includes(w)) fail(w, 'kein App-Ordner mit index.html');
const apps = wanted.length ? wanted.filter((w) => allApps.includes(w)) : allApps;

for (const a of apps) checkApp(a);
checkStartseite(allApps);

for (const n of notes) console.log(`Hinweis  ${n}`);
for (const e of errors) console.log(`FEHLER   ${e}`);
console.log(errors.length ? `\n${errors.length} Fehler, ${apps.length} Apps geprüft.` : `OK: ${apps.length} Apps und Startseite geprüft${notes.length ? `, ${notes.length} Hinweise` : ''}.`);
process.exit(errors.length ? 1 : 0);
