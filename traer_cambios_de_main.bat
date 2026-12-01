@echo off
rem SOLO para la carpeta de la DEMO (rama demo): trae el diseno de main y regenera el itinerario
rem con los datos atemporales de la demo. Despues, publicar.bat publica la demo.
cd /d "%~dp0"
set "RAMA="
for /f %%b in ('git symbolic-ref --short HEAD') do set "RAMA=%%b"
if not "%RAMA%"=="demo" goto no_demo
git diff --quiet
if errorlevel 1 goto sin_guardar
git diff --cached --quiet
if errorlevel 1 goto sin_guardar
git config merge.ours.driver true
echo == Trayendo los cambios de main a la demo
git merge -X theirs --no-edit main
if errorlevel 1 goto error
set PYTHONUTF8=1
set "PY="
for %%P in (python py python3.13 python3.12 python3) do if not defined PY (%%P -c "1" >nul 2>&1 && set "PY=%%P")
if not defined PY goto sin_python
echo == Regenerando el itinerario de la demo
cd /d "%~dp0herramientas\itinerario"
%PY% build_dias.py
if errorlevel 1 goto error
%PY% run_itin.py
if errorlevel 1 goto error
cd /d "%~dp0"
git add -A
git diff --cached --quiet
if errorlevel 1 git commit -q -m "Demo: itinerario regenerado tras traer cambios de main"
echo.
echo Listo. Revisa arriba si aparece algun "ojo tiempos" y luego lanza publicar.bat para publicar la demo.
pause
exit /b 0
:no_demo
echo Este .bat solo se usa en la carpeta de la DEMO, rama demo. Esta carpeta esta en la rama "%RAMA%".
pause
exit /b 1
:sin_guardar
echo Hay cambios sin guardar en la carpeta de la demo. No se ha hecho nada: avisa a Claude.
pause
exit /b 1
:sin_python
echo No se encuentra Python. Instala Python 3 y vuelve a probar.
pause
exit /b 1
:error
echo.
echo Ha fallado. No publiques la demo todavia: copia el mensaje de arriba y pasaselo a Claude.
pause
exit /b 1
