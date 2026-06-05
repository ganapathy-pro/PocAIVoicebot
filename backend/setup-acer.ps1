# Run on the Acer Predator (Windows) as Administrator for firewall steps,
# or as a normal user for Python/venv setup.
#
# Usage:
#   Set-ExecutionPolicy -Scope Process Bypass
#   .\setup-acer.ps1

$ErrorActionPreference = "Stop"

Write-Host "=== SpeechLLM backend setup (Acer) ===" -ForegroundColor Cyan

function Test-Command($name) {
    return [bool](Get-Command $name -ErrorAction SilentlyContinue)
}

function Refresh-SessionPath {
    $machinePath = [System.Environment]::GetEnvironmentVariable("Path", "Machine")
    $userPath = [System.Environment]::GetEnvironmentVariable("Path", "User")
    $env:Path = "$machinePath;$userPath"
}

function Find-FfmpegExe {
    Refresh-SessionPath

    $cmd = Get-Command ffmpeg -ErrorAction SilentlyContinue
    if ($cmd) {
        return $cmd.Source
    }

    $searchRoots = @(
        "$env:LOCALAPPDATA\Microsoft\WinGet\Packages",
        "$env:ProgramFiles",
        "$env:ProgramFiles(x86)",
        "C:\ffmpeg"
    )

    foreach ($root in $searchRoots) {
        if (-not (Test-Path $root)) { continue }
        $match = Get-ChildItem -Path $root -Filter ffmpeg.exe -Recurse -ErrorAction SilentlyContinue |
            Select-Object -First 1
        if ($match) {
            return $match.FullName
        }
    }

    return $null
}

function Ensure-Ffmpeg {
    $ffmpegExe = Find-FfmpegExe
    if ($ffmpegExe) {
        $ffmpegDir = Split-Path -Parent $ffmpegExe
        if ($env:Path -notlike "*$ffmpegDir*") {
            $env:Path = "$ffmpegDir;$env:Path"
        }
        Write-Host "Using ffmpeg: $ffmpegExe"
        & $ffmpegExe -version | Select-Object -First 1
        return $ffmpegExe
    }

    Write-Host "ffmpeg not found. Installing via winget..."
    winget install --id Gyan.FFmpeg -e --accept-source-agreements --accept-package-agreements
    Refresh-SessionPath

    $ffmpegExe = Find-FfmpegExe
    if (-not $ffmpegExe) {
        Write-Host "ffmpeg installed but not on PATH yet." -ForegroundColor Yellow
        Write-Host "Close this PowerShell window, open a new one, cd backend, and run .\setup-acer.ps1 again."
        Write-Host "Or add ffmpeg manually to PATH, then rerun setup."
        exit 1
    }

    $ffmpegDir = Split-Path -Parent $ffmpegExe
    $env:Path = "$ffmpegDir;$env:Path"
    Write-Host "Using ffmpeg: $ffmpegExe"
    & $ffmpegExe -version | Select-Object -First 1
    return $ffmpegExe
}

function Set-EnvValue($filePath, $key, $value) {
    $lines = @()
    if (Test-Path $filePath) {
        $lines = Get-Content $filePath
    }

    $updated = $false
    $newLines = foreach ($line in $lines) {
        if ($line -match "^\s*$key\s*=") {
            $updated = $true
            "$key=$value"
        } else {
            $line
        }
    }

    if (-not $updated) {
        if ($newLines.Count -gt 0 -and $newLines[-1] -ne "") {
            $newLines += ""
        }
        $newLines += "$key=$value"
    }

    Set-Content -Path $filePath -Value $newLines -Encoding utf8
}

Write-Host "`n[1/5] Checking Python..."
if (-not (Test-Command python)) {
    Write-Host "Python not found. Install Python 3.11+ from https://www.python.org/downloads/" -ForegroundColor Yellow
    Write-Host "  winget install Python.Python.3.11"
    exit 1
}
python --version

Write-Host "`n[2/5] Checking ffmpeg..."
$ffmpegExe = Ensure-Ffmpeg

Write-Host "`n[3/5] Checking Ollama..."
if (-not (Test-Command ollama)) {
    Write-Host "Ollama not found. Install from https://ollama.com/download" -ForegroundColor Yellow
    Write-Host "  winget install Ollama.Ollama"
    exit 1
}
ollama --version

Write-Host "`n[4/5] Pulling default LLM model (qwen2.5:7b)..."
ollama pull qwen2.5:7b

Write-Host "`n[5/5] Creating Python virtual environment..."
$backendDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $backendDir

if (-not (Test-Path ".venv")) {
    python -m venv .venv
}

& .\.venv\Scripts\Activate.ps1
pip install --upgrade pip
pip install -r requirements.txt

if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "Created .env from .env.example"
}

Set-EnvValue ".env" "FFMPEG_BIN" ($ffmpegExe -replace "\\", "/")

Write-Host "`n=== Setup complete ===" -ForegroundColor Green
Write-Host "Next: run .\start-server.ps1 (as Admin once for firewall rule)"
Write-Host "Then on Mac: set Backend base URL to http://<this-pc-ip>:8000"
