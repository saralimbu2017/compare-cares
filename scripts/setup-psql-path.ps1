# Adds the newest PostgreSQL bin folder to your user PATH (PowerShell, cmd, VS Code).
# Safe to run more than once. Usage:
#   powershell -ExecutionPolicy Bypass -File scripts\setup-psql-path.ps1

$base = "C:\Program Files\PostgreSQL"
if (-not (Test-Path $base)) {
    Write-Error "PostgreSQL not found in $base. Install it first."
    exit 1
}

$ver = Get-ChildItem $base -Directory |
    Where-Object Name -match '^\d+$' |
    Sort-Object { [int]$_.Name } -Descending |
    Select-Object -First 1
$bin = Join-Path $ver.FullName "bin"

$userPath = [Environment]::GetEnvironmentVariable("Path", "User")
if (($userPath -split ';') -contains $bin) {
    Write-Host "Already set up: $bin is on your PATH"
} else {
    [Environment]::SetEnvironmentVariable("Path", "$userPath;$bin", "User")
    Write-Host "Added $bin to your user PATH"
}

# Make it work in this window too, without reopening it.
if (-not (($env:Path -split ';') -contains $bin)) { $env:Path += ";$bin" }
psql --version