@echo off
cd /d "%~dp0"
echo RAR86G laeuft auf http://localhost:8686  (Fenster schliessen zum Beenden)
start "" http://localhost:8686
python -m http.server 8686 || py -m http.server 8686
pause
