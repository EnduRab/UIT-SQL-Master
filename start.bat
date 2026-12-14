@echo off
chcp 65001 >nul
echo ============================================================
echo   UIT SQL Master - Luyen thi CSDL UIT theo dang cau SQL
echo   Mo trinh duyet tai: http://localhost:5173
echo ============================================================
cd /d "%~dp0"
start "" "http://localhost:5173"
python -m http.server 5173
