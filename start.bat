@echo off
title Gwangju Cafe
cd /d "%~dp0"
start "" "http://localhost:9263/#/home"
py server.py
if errorlevel 1 python server.py
pause
