@echo off
TITLE GitHub Auto-Push
echo 🚀 Starting Auto-Push to GitHub...
cd /d "%~dp0"

echo 📦 Adding all changes...
git add -A

echo 💾 Committing changes...
:: Checking if there are changes to commit to avoid error messages
git diff --cached --quiet
if errorlevel 1 (
    git commit -m "Update: %date% %time%"
) else (
    echo ℹ️ No changes to commit.
)

echo ⬆️ Pushing to GitHub (Force)...
git push origin main --force

echo.
echo ✅ Sync Complete!
timeout /t 3 >nul 2>&1

