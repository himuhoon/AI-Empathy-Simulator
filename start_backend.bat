@echo off
REM AI Empathy Simulator - Backend Startup Script (Root Level)
REM This script starts the backend server from the project root

echo Starting AI Empathy Simulator Backend...

REM Change to backend directory
cd backend

REM Check if .env file exists
if exist .env (
    echo Found .env file - loading configuration
) else (
    echo No .env file found. Using environment variables or defaults.
    echo To use Gemini API, create backend\.env file with: EMPATHY_GEMINI_API_KEY=your_key
)

REM Activate virtual environment
if exist .venv\Scripts\activate.bat (
    echo Activating virtual environment...
    call .venv\Scripts\activate.bat
) else (
    echo Warning: Virtual environment not found. Creating one...
    python -m venv .venv
    call .venv\Scripts\activate.bat
    echo Installing dependencies...
    pip install -r requirements.txt
)

REM Start the backend
echo.
echo Starting backend server on http://127.0.0.1:8000
echo Press Ctrl+C to stop
echo.
python main.py

pause

