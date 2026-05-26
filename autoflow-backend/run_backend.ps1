$ErrorActionPreference = "Stop"

if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
}

$envFilePath = Join-Path (Get-Location) ".env"
if (-not (Select-String -Path $envFilePath -Pattern '^TELEGRAM_BOT_TOKEN=' -Quiet)) {
    Write-Warning "TELEGRAM_BOT_TOKEN is not set in $envFilePath"
}

if (-not $env:DATABASE_URL) {
    $tempDbDir = Join-Path $env:TEMP "autoflow"
    New-Item -ItemType Directory -Force -Path $tempDbDir | Out-Null
    $env:DATABASE_URL = "sqlite:///$($tempDbDir.Replace('\', '/'))/autoflow.db"
}

# Clear port 8000 if it's already in use (common during reloads/crashes)
$portProcess = Get-NetTCPConnection -LocalPort 8000 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique
if ($portProcess) {
    Write-Host "Cleaning up existing process on port 8000 (PID: $portProcess)..." -ForegroundColor Cyan
    Stop-Process -Id $portProcess -Force -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 1
}

python -m uvicorn main:app --host 0.0.0.0 --reload
