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

Write-Host "`n[1/5] Checking Python..."
if (-not (Test-Command python)) {
    Write-Host "Python not found. Install Python 3.11 from https://www.python.org/downloads/" -ForegroundColor Yellow
    Write-Host "  winget install Python.Python.3.11"
    exit 1
}
python --version

Write-Host "`n[2/5] Checking ffmpeg..."
if (-not (Test-Command ffmpeg)) {
    Write-Host "ffmpeg not found. Installing via winget..."
    winget install --id Gyan.FFmpeg -e --accept-source-agreements --accept-package-agreements
}
ffmpeg -version | Select-Object -First 1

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

Write-Host "`n=== Setup complete ===" -ForegroundColor Green
Write-Host "Next: run .\start-server.ps1 (as Admin once for firewall rule)"
Write-Host "Then on Mac: set Backend base URL to http://<this-pc-ip>:8000"
