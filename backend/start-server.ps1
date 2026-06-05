# Start SpeechLLM backend on LAN (0.0.0.0:8000).
# Run from backend folder on the Acer Predator.
#
# Usage:
#   Set-ExecutionPolicy -Scope Process Bypass
#   .\start-server.ps1

$ErrorActionPreference = "Stop"

$backendDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $backendDir

$port = 8000
$ruleName = "SpeechLLM Backend"

Write-Host "=== SpeechLLM backend ===" -ForegroundColor Cyan

$ip = (Get-NetIPAddress -AddressFamily IPv4 |
    Where-Object { $_.IPAddress -notlike "127.*" -and $_.PrefixOrigin -ne "WellKnown" } |
    Select-Object -First 1).IPAddress

if ($ip) {
    Write-Host "LAN URL for Mac frontend: http://${ip}:${port}" -ForegroundColor Green
} else {
    Write-Host "Could not detect LAN IP. Run: ipconfig" -ForegroundColor Yellow
}

$existingRule = Get-NetFirewallRule -DisplayName $ruleName -ErrorAction SilentlyContinue
if (-not $existingRule) {
    Write-Host "Adding Windows firewall rule for TCP ${port}..."
    try {
        New-NetFirewallRule `
            -DisplayName $ruleName `
            -Direction Inbound `
            -Action Allow `
            -Protocol TCP `
            -LocalPort $port | Out-Null
        Write-Host "Firewall rule created." -ForegroundColor Green
    } catch {
        Write-Host "Could not add firewall rule (run PowerShell as Admin):" -ForegroundColor Yellow
        Write-Host $_.Exception.Message
    }
} else {
    Write-Host "Firewall rule already exists."
}

if (-not (Test-Path ".venv")) {
    Write-Host ".venv not found. Run .\setup-acer.ps1 first." -ForegroundColor Red
    exit 1
}

& .\.venv\Scripts\Activate.ps1

Write-Host "`nStarting server on http://0.0.0.0:${port} ..."
Write-Host "Health check: http://127.0.0.1:${port}/health"
Write-Host "Press Ctrl+C to stop.`n"

uvicorn main:app --host 0.0.0.0 --port $port
