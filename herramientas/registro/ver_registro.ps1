# Muestra el registro de uso de WayFar (real y demo) desde la hoja de Google. Solo para desarrolladores.
# Necesita la dirección /exec (en www/comun/viaje.js, «registro») y la clave secreta de herramientas/registro/clave.txt.
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$aqui = Split-Path -Parent $MyInvocation.MyCommand.Path
$raiz = Resolve-Path (Join-Path $aqui '..\..')
$viaje = Get-Content (Join-Path $raiz 'www\comun\viaje.js') -Raw -Encoding UTF8
if ($viaje -notmatch "registro:\s*'([^']+)'") { Write-Host 'Falta la direccion de la hoja en www/comun/viaje.js (registro).' -ForegroundColor Red; exit 1 }
$url = $Matches[1]
$fClave = Join-Path $aqui 'clave.txt'
if (-not (Test-Path $fClave)) { Write-Host "Falta $fClave" -ForegroundColor Red; exit 1 }
$clave = (Get-Content $fClave -Raw).Trim()
$filas = Invoke-RestMethod -Uri ($url + '?clave=' + $clave)
if ($filas -is [string]) { Write-Host "La hoja responde: $filas (revisa que la CLAVE del script coincide con clave.txt)" -ForegroundColor Red; exit 1 }
$filas = @($filas)
if ($filas.Count -eq 0) { Write-Host 'El registro esta vacio.'; exit 0 }

Write-Host "`n==== Quien usa WayFar ($($filas.Count) anotaciones) ====" -ForegroundColor Cyan
$filas | Group-Object entorno, nombre | ForEach-Object {
  $g = $_.Group | Sort-Object fecha
  [pscustomobject]@{
    Entorno = $g[0].entorno; Nombre = $g[0].nombre
    'Primera vez' = $g[0].fecha; 'Ultima vez' = $g[-1].fecha
    Usos = @($g | Where-Object evento -eq 'uso').Count
    Apps = (($g | Where-Object { $_.app -ne 'portal' } | Select-Object -ExpandProperty app -Unique) -join ', ')
    Moviles = @($g | Select-Object -ExpandProperty dispositivo -Unique).Count
  }
} | Sort-Object 'Ultima vez' -Descending | Format-Table -AutoSize

Write-Host '==== Ultimas 30 anotaciones ====' -ForegroundColor Cyan
$filas | Sort-Object fecha -Descending | Select-Object -First 30 fecha, entorno, nombre, evento, app, dispositivo | Format-Table -AutoSize

$csv = Join-Path $aqui 'registro.csv'
$filas | Export-Csv $csv -NoTypeInformation -Encoding UTF8 -Delimiter ';'
Write-Host "Registro completo guardado en $csv (se abre con Excel)."
