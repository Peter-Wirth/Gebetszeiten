<#
Holt die Aufrufzahlen der Gebetszeiten-App und legt sie als CSV (öffnet in Excel) in einen OneDrive-Ordner.

Einmal einrichten (fragt nach dem Schlüssel und legt einen täglichen Abruf um 08:00 an):
  powershell -ExecutionPolicy Bypass -File zahlen-nach-onedrive.ps1 -Einrichten -Url https://... -Ordner "$env:OneDrive\Mein Ordner"
Danach läuft es von selbst. Der Schlüssel liegt verschlüsselt im Windows-Profil, nicht im OneDrive.
#>
param([switch]$Einrichten, [string]$Url, [string]$Ordner)
$ErrorActionPreference = 'Stop'
$basis = Join-Path $env:LOCALAPPDATA 'GebetszeitenZaehler'
$konfig = Join-Path $basis 'konfig.xml'

if ($Einrichten) {
    if (-not $Url -or -not (Test-Path -LiteralPath $Ordner -PathType Container)) { throw 'Bitte -Url und einen vorhandenen -Ordner angeben.' }
    New-Item -ItemType Directory -Force $basis | Out-Null
    @{ Url = $Url.TrimEnd('/'); Ordner = $Ordner; Schluessel = (Read-Host 'Schluessel' -AsSecureString) } | Export-Clixml $konfig
    $kopie = Join-Path $basis 'zahlen-nach-onedrive.ps1'
    if ($PSCommandPath -ne $kopie) { Copy-Item -LiteralPath $PSCommandPath $kopie -Force }
    $aktion = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument "-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$kopie`""
    $zeit = New-ScheduledTaskTrigger -Daily -At 08:00
    $opt = New-ScheduledTaskSettingsSet -StartWhenAvailable
    Register-ScheduledTask -TaskName 'Gebetszeiten-Aufrufe' -Action $aktion -Trigger $zeit -Settings $opt -Force | Out-Null
}

$k = Import-Clixml $konfig
$schluessel = (New-Object System.Net.NetworkCredential('', $k.Schluessel)).Password
$ziel = Join-Path $k.Ordner 'gebetszeiten-aufrufe.csv'
$neu = Join-Path $basis 'neu.csv'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
Invoke-WebRequest -UseBasicParsing -Uri ($k.Url + '/zahlen.csv') -Headers @{ Authorization = "Bearer $schluessel" } -OutFile $neu
Move-Item -LiteralPath $neu $ziel -Force
Write-Host "Gespeichert: $ziel"
