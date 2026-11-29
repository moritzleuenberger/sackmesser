# Richtet einen frischen Klon ein: Pre-Commit-Hook aktivieren und die Skills für Claude Code verlinken.
# Aufruf: powershell -ExecutionPolicy Bypass -File scripts/setup.ps1
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

git config core.hooksPath .githooks
"Hook-Pfad gesetzt: .githooks"

New-Item -ItemType Directory -Force .claude/skills | Out-Null
foreach ($dir in Get-ChildItem .agents/skills -Directory) {
    $link = Join-Path ".claude/skills" $dir.Name
    if (-not (Test-Path $link)) {
        New-Item -ItemType Junction -Path $link -Target $dir.FullName | Out-Null
        "Skill verlinkt: $($dir.Name)"
    }
}

# .claude/skills enthält nur lokale Verlinkungen und gehört nicht ins Repo.
$exclude = ".git/info/exclude"
if (-not (Select-String -Path $exclude -Pattern '^\.claude/skills/$' -Quiet)) {
    Add-Content $exclude ".claude/skills/"
    "Lokal ausgeschlossen: .claude/skills/"
}
"Fertig."
