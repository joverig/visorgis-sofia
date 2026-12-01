# Publica WayFar. Sirve para los dos entornos y detecta cuál es por la rama de la carpeta:
#   rama main -> app real  -> repo origin (joverig/visorgis-sofia) -> https://joverig.github.io/visorgis-sofia/
#   rama demo -> demo      -> repo demo   (joverig/wayfar-demo)    -> https://joverig.github.io/wayfar-demo/
#  1. Sube la version (AAAAMMDDhhmm) en www\version.txt y en los ?v= de los html de www
#  2. Commit y push de la rama a la rama main del repo de su entorno
#  3. Rama gh-pages = copia exacta de www (la de ese commit) + .nojekyll; commit y push
# Uso: publicar.bat ["mensaje del commit"]
param([string]$Mensaje = '')

$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$utf8 = New-Object System.Text.UTF8Encoding($false)
$ver = "versi$([char]0x00F3)n"
$atribucion = 'Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>'

function Ejecutar-Git {
    & git.exe @args
    if ($LASTEXITCODE -ne 0) { throw "Ha fallado: git $($args -join ' ')" }
}
function Existe([string]$ref) { & git.exe rev-parse -q --verify $ref *> $null; return ($LASTEXITCODE -eq 0) }
function Contiene([string]$antiguo, [string]$nuevo) { & git.exe merge-base --is-ancestor $antiguo $nuevo *> $null; return ($LASTEXITCODE -eq 0) }

if (-not (Get-Command git -ErrorAction SilentlyContinue)) { throw 'No se encuentra git.' }
if (-not (Test-Path '.git')) { throw 'Esta carpeta no es un repositorio git.' }
$rama = (& git.exe symbolic-ref --short HEAD).Trim()   # funciona aunque la rama aun no tenga commits
$ENTORNOS = @{
    'main' = @{ Remoto = 'origin'; Nombre = 'APP REAL'; Web = 'https://joverig.github.io/visorgis-sofia/' }
    'demo' = @{ Remoto = 'demo';   Nombre = 'DEMO';     Web = 'https://joverig.github.io/wayfar-demo/' }
}
if (-not $ENTORNOS.ContainsKey($rama)) { throw "Estas en la rama '$rama': solo se publica desde main (app real) o demo." }
$E = $ENTORNOS[$rama]; $remoto = $E.Remoto
Write-Host "======== Publicando: $($E.Nombre) (rama $rama) ========" -ForegroundColor Cyan

Write-Host '== Trayendo cambios de GitHub'
Ejecutar-Git fetch $remoto
$forzar = $false
if ((Existe "$remoto/main") -and (Existe 'HEAD')) {
    if (Contiene "$remoto/main" 'HEAD') {
        # GitHub no tiene nada que no tengamos: se publica normal
    } elseif (Contiene 'HEAD' "$remoto/main") {
        Write-Host 'GitHub tiene commits que no tienes; los integro.'
        Ejecutar-Git merge --ff-only "$remoto/main"
    } elseif ($rama -eq 'demo') {
        Write-Host ''
        Write-Host 'La rama main del repo de la DEMO en GitHub tiene un historial distinto (la copia antigua de la demo).' -ForegroundColor Yellow
        Write-Host 'Para unificarlo hay que SUSTITUIRLO por el de esta carpeta. La web de la demo no se pierde.' -ForegroundColor Yellow
        $r = Read-Host 'Escribe SI para sustituirlo'
        if ($r -ne 'SI') { throw 'Publicacion cancelada: no se ha subido nada.' }
        $forzar = $true
    } else {
        throw 'main en GitHub y en esta carpeta han divergido. No se publica: avisa a Claude.'
    }
}

# 1. Version
$archVersion = Join-Path $PSScriptRoot 'www\version.txt'
$antigua = ([IO.File]::ReadAllText($archVersion)).Trim()
$nueva = Get-Date -Format 'yyyyMMddHHmm'
if ($nueva -eq $antigua) { throw "La $ver $nueva ya esta publicada; espera un minuto." }
Write-Host "== $ver $antigua -> $nueva"
$cambiados = 0
Get-ChildItem -Path (Join-Path $PSScriptRoot 'www') -Recurse -File -Include *.html | ForEach-Object {
    $texto = [IO.File]::ReadAllText($_.FullName, $utf8)
    if ($texto.Contains("?v=$antigua")) {
        [IO.File]::WriteAllText($_.FullName, $texto.Replace("?v=$antigua", "?v=$nueva"), $utf8)
        $cambiados++
    }
}
[IO.File]::WriteAllText($archVersion, "$nueva`n", $utf8)
Write-Host "   $cambiados html actualizados"

# 2. Commit y push
if ($Mensaje -eq '') { $Mensaje = "Publica $ver $nueva" } else { $Mensaje = "$Mensaje ($ver $nueva)" }
Write-Host "== Commit y push a $remoto/main"
Ejecutar-Git add -A
& git.exe status --short
Ejecutar-Git commit -q -m $Mensaje -m $atribucion
if ($forzar) { Ejecutar-Git push --force-with-lease=main "$remoto" "HEAD:refs/heads/main" } else { Ejecutar-Git push $remoto "HEAD:refs/heads/main" }

# 3. gh-pages = www + .nojekyll, construido sin tocar la carpeta de trabajo
Write-Host '== Actualizando gh-pages'
$tmp = Join-Path ([IO.Path]::GetTempPath()) ("visorgis_" + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory $tmp | Out-Null
try {
    $vacio = Join-Path $tmp 'nojekyll'
    [IO.File]::WriteAllText($vacio, '')
    $blob = (& git.exe hash-object -w $vacio).Trim()
    $env:GIT_INDEX_FILE = Join-Path $tmp 'index'
    Ejecutar-Git read-tree 'HEAD:www'
    Ejecutar-Git update-index --add --cacheinfo "100644,$blob,.nojekyll"
    $arbol = (& git.exe write-tree).Trim()
} finally {
    Remove-Item Env:GIT_INDEX_FILE -ErrorAction SilentlyContinue
    Remove-Item -Recurse -Force $tmp -ErrorAction SilentlyContinue
}
$hayPages = Existe "$remoto/gh-pages"
if ($hayPages -and ((& git.exe rev-parse "$remoto/gh-pages^{tree}").Trim() -eq $arbol)) {
    Write-Host '   gh-pages ya estaba al dia.'
} else {
    $padre = @(); if ($hayPages) { $padre = @('-p', "$remoto/gh-pages") }
    $commit = (& git.exe commit-tree $arbol @padre -m "Publica $ver $nueva" -m $atribucion).Trim()
    if ($LASTEXITCODE -ne 0) { throw 'Ha fallado git commit-tree' }
    Ejecutar-Git push $remoto "${commit}:refs/heads/gh-pages"
    Ejecutar-Git fetch -q $remoto gh-pages
}

Write-Host ''
Write-Host "Publicada la $ver $nueva de la $($E.Nombre) en $($E.Web)" -ForegroundColor Green
Write-Host '(GitHub Pages tarda uno o dos minutos en actualizarse)'
