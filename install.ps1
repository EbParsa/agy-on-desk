# agy-on-desk one-line installer for Windows (PowerShell)
# Usage: irm https://raw.githubusercontent.com/EbParsa/agy-on-desk/main/install.ps1 | iex

$ErrorActionPreference = "Stop"

$RepoRaw    = "https://raw.githubusercontent.com/EbParsa/agy-on-desk/main"
$ReleaseZip = "https://github.com/EbParsa/agy-on-desk/releases/latest/download/agy-mascot.zip"

$ClawdDir   = Join-Path $env:APPDATA "clawd-on-desk"
$ThemesDir  = Join-Path $ClawdDir "themes"
$ThemeDst   = Join-Path $ThemesDir "agy-mascot"
$PrefsPath  = Join-Path $ClawdDir "clawd-prefs.json"

$GeminiDir  = Join-Path $env:USERPROFILE ".gemini\config"
$HookDst    = Join-Path $GeminiDir "clawd-fast-hook.js"
$HooksJson  = Join-Path $GeminiDir "hooks.json"

Write-Host ""
Write-Host "Installing agy-on-desk..." -ForegroundColor Cyan

# Check if Clawd on Desk is currently running (closing prevents prefs overwrite on exit)
$running = Get-Process -Name "Clawd on Desk" -ErrorAction SilentlyContinue
if ($running) {
    Write-Host "[!] Clawd on Desk is running - stopping it temporarily so settings stay saved..." -ForegroundColor Yellow
    Stop-Process -Name "Clawd on Desk" -Force -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 1
}

# 1. Download and install theme from latest GitHub Release
$tmpDir = Join-Path ([System.IO.Path]::GetTempPath()) ("agy-on-desk-" + [System.Guid]::NewGuid().ToString("N"))
$tmpZip = Join-Path $tmpDir "agy-mascot.zip"
New-Item -ItemType Directory -Force -Path $tmpDir, $ThemesDir | Out-Null

try {
    Write-Host "[1/3] Downloading Antigravity Mascot theme..."
    Invoke-WebRequest -Uri $ReleaseZip -OutFile $tmpZip -UseBasicParsing
    if (Test-Path $ThemeDst) { Remove-Item -Recurse -Force $ThemeDst }
    Expand-Archive -Path $tmpZip -DestinationPath $ThemesDir -Force
    Write-Host "      Installed -> $ThemeDst" -ForegroundColor Green
} finally {
    if (Test-Path $tmpDir) { Remove-Item -Recurse -Force $tmpDir -ErrorAction SilentlyContinue }
}

# 2. Install ultra-fast direct Node hook (if Node.js is available)
$nodeCmd = Get-Command node -ErrorAction SilentlyContinue
if ($nodeCmd) {
    Write-Host "[2/3] Installing ultra-fast Antigravity hook..."
    New-Item -ItemType Directory -Force -Path $GeminiDir | Out-Null
    Invoke-WebRequest -Uri "$RepoRaw/hooks/clawd-fast-hook.js" -OutFile $HookDst -UseBasicParsing

    if ((Test-Path $HooksJson) -and -not (Test-Path "$HooksJson.bak")) {
        Copy-Item $HooksJson "$HooksJson.bak"
    }

    $existing = [ordered]@{}
    if (Test-Path $HooksJson) {
        $rawText = Get-Content -Raw $HooksJson
        if ($rawText -and $rawText.Trim()) {
            $parsed = $rawText | ConvertFrom-Json
            foreach ($prop in $parsed.PSObject.Properties) {
                $existing[$prop.Name] = $prop.Value
            }
        }
    }

    $nodePath = $nodeCmd.Source -replace '\\', '/'
    $hookPath = $HookDst -replace '\\', '/'
    $mkCmd = { param($ev) "`"$nodePath`" `"$hookPath`" $ev" }

    $existing["clawd"] = @{
        PreInvocation  = @(@{ type = "command"; command = (& $mkCmd "PreInvocation");  timeout = 5 })
        PostToolUse    = @(@{ matcher = "*"; hooks = @(@{ type = "command"; command = (& $mkCmd "PostToolUse"); timeout = 5 }) })
        PostInvocation = @(@{ type = "command"; command = (& $mkCmd "PostInvocation"); timeout = 5 })
        Stop           = @(@{ type = "command"; command = (& $mkCmd "Stop");           timeout = 5 })
    }

    $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
    [System.IO.File]::WriteAllText($HooksJson, ($existing | ConvertTo-Json -Depth 10), $utf8NoBom)
    Write-Host "      Hook ready -> $HooksJson" -ForegroundColor Green
} else {
    Write-Host "[2/3] Node.js not found - skipped fast hook (you can enable 'Antigravity CLI' inside Clawd Settings)." -ForegroundColor Yellow
}

# 3. Enable antigravity-cli & safe fullscreen/edge-pinning defaults
if (Test-Path $PrefsPath) {
    Write-Host "[3/3] Updating Clawd on Desk preferences..."
    if (-not (Test-Path "$PrefsPath.bak")) { Copy-Item $PrefsPath "$PrefsPath.bak" }

    $prefs = Get-Content -Raw $PrefsPath | ConvertFrom-Json
    if (-not $prefs.agents) {
        $prefs | Add-Member -NotePropertyName "agents" -NotePropertyValue ([pscustomobject]@{})
    }
    $agyObj = [pscustomobject]@{
        integrationInstalled = $true
        enabled              = $true
        permissionsEnabled   = $false
    }
    if ($prefs.agents.PSObject.Properties.Name -contains "antigravity-cli") {
        $prefs.agents."antigravity-cli" = $agyObj
    } else {
        $prefs.agents | Add-Member -NotePropertyName "antigravity-cli" -NotePropertyValue $agyObj
    }

    $defaults = @{
        fullscreenOverlay      = $false
        fullscreenAutoHide     = $true
        flashTaskbarOnComplete = $false
        allowEdgePinning       = $true
        disableMiniMode        = $false
        idleActivities         = $true
    }
    foreach ($k in $defaults.Keys) {
        if ($prefs.PSObject.Properties.Name -contains $k) {
            $prefs.$k = $defaults[$k]
        } else {
            $prefs | Add-Member -NotePropertyName $k -NotePropertyValue $defaults[$k]
        }
    }

    $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
    [System.IO.File]::WriteAllText($PrefsPath, ($prefs | ConvertTo-Json -Depth 20), $utf8NoBom)
    Write-Host "      Enabled Antigravity, edge pinning, and fullscreen auto-hide." -ForegroundColor Green
} else {
    Write-Host "[3/3] Clawd prefs not found yet - open Clawd on Desk once, then re-run to auto-configure." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Done! Open Clawd on Desk -> right-click -> Settings -> Theme -> 'Antigravity Mascot'." -ForegroundColor Cyan
Write-Host "Drag it to either screen edge to test peeking mini mode!"
Write-Host ""
