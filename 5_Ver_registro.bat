@echo off
rem Registro de uso de WayFar (quien ha entrado y cuando). Solo para desarrolladores.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0herramientas\registro\ver_registro.ps1"
pause
